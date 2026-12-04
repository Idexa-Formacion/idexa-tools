import { readFileSync } from 'node:fs'
import exifr from 'exifr'
import { unzlibSync, zipSync, strToU8 } from 'fflate'
import { describe, expect, it } from 'vitest'
import { crc32 } from '../_shared/crc32'
import { fitRect, resolveResize } from '../_shared/image-pipeline'
import {
  minimalOrientationApp1,
  readExifOrientation,
  stripJpeg,
  stripPng,
  stripWebp,
} from '../_shared/metadata-strip'
import { encodePng8 } from '../_shared/png8'
import { wrapText } from '../_shared/text-layout'
import { createZip, readZip } from '../_shared/zip'
import { centeredRect, clampRect, resizeFrom } from '../image-cropper/crop'
import { groupMetadata, privacyFlags, formatValue } from '../image-metadata-viewer/metadata'
import { hexRows, parseOffset } from '../file-inspector/hex'
import { listZip } from '../zip-extractor/unzip'
import { formatSeconds } from '../file-metadata-viewer/media'

const fixture = (name: string) => new Uint8Array(readFileSync(`e2e/fixtures/${name}`))
const ascii = (b: Uint8Array) => String.fromCharCode(...b)

/** Extrae los datos de imagen comprimidos (desde SOS) para comprobar que no cambian. */
function jpegScan(b: Uint8Array): Uint8Array {
  for (let i = 2; i < b.length - 1;) {
    if (b[i + 1] === 0xda) return b.subarray(i)
    i += 2 + (((b[i + 2] ?? 0) << 8) | (b[i + 3] ?? 0))
  }
  throw new Error('sin SOS')
}

function pngChunks(b: Uint8Array): string[] {
  const types: string[] = []
  for (let i = 8; i < b.length;) {
    const len = new DataView(b.buffer, b.byteOffset + i).getUint32(0)
    types.push(ascii(b.subarray(i + 4, i + 8)))
    i += 12 + len
  }
  return types
}

describe('eliminación de metadatos sin pérdida', () => {
  it('JPEG: elimina EXIF/GPS y comentario, conserva píxeles y orientación', async () => {
    const input = fixture('photo-exif.jpg')
    expect((await exifr.gps(input))?.latitude).toBeCloseTo(37.386, 2)
    const r = stripJpeg(input)
    expect(r.removed).toEqual(expect.arrayContaining(['EXIF', 'Comentario']))
    expect(r.orientationKept).toBe(6)
    expect(await exifr.gps(r.bytes)).toBeUndefined()
    const after = await exifr.parse(r.bytes, { tiff: true, exif: true })
    expect(after?.Make).toBeUndefined()
    expect(after?.Orientation).toBeDefined()
    expect(ascii(r.bytes)).not.toContain('secret comment')
    expect(jpegScan(r.bytes)).toEqual(jpegScan(input))
    expect(r.bytes.length).toBeLessThan(input.length)
  })

  it('JPEG: la orientación mínima es un EXIF válido', () => {
    const seg = minimalOrientationApp1(8)
    expect(readExifOrientation(seg.subarray(4))).toBe(8)
    expect(() => stripJpeg(new Uint8Array([1, 2, 3]))).toThrow()
  })

  it('PNG: elimina textos y conserva los bloques de imagen', () => {
    const input = fixture('logo-meta.png')
    expect(pngChunks(input)).toEqual(expect.arrayContaining(['tEXt', 'iTXt']))
    const r = stripPng(input)
    const chunks = pngChunks(r.bytes)
    expect(chunks).not.toContain('tEXt')
    expect(chunks).not.toContain('iTXt')
    expect(chunks[0]).toBe('IHDR')
    expect(chunks.at(-1)).toBe('IEND')
    expect(ascii(r.bytes)).not.toContain('Ana Secreta')
    expect(r.removed).toEqual(expect.arrayContaining(['tEXt', 'iTXt']))
  })

  it('WEBP: elimina EXIF, corrige VP8X y el tamaño RIFF', () => {
    const input = fixture('image-exif.webp')
    expect(ascii(input)).toContain('IDEXA Cam')
    const r = stripWebp(input)
    expect(r.removed).toContain('EXIF')
    expect(ascii(r.bytes.subarray(0, 4))).toBe('RIFF')
    const riff = new DataView(r.bytes.buffer, r.bytes.byteOffset).getUint32(4, true)
    expect(riff).toBe(r.bytes.length - 8)
    expect(ascii(r.bytes)).not.toContain('IDEXA Cam')
    const vp8x = ascii(r.bytes).indexOf('VP8X')
    if (vp8x >= 0) expect((r.bytes[vp8x + 8] ?? 0) & 0x08).toBe(0)
  })
})

describe('PNG con paleta', () => {
  it('genera un PNG indexado válido con transparencia', () => {
    const w = 4,
      h = 2
    const rgba = new Uint8Array(w * h * 4)
    for (let i = 0; i < w * h; i++) rgba.set(i % 2 ? [255, 0, 0, 255] : [0, 0, 255, 0], i * 4)
    const png = encodePng8(rgba, w, h, 16)
    expect(pngChunks(png)).toEqual(['IHDR', 'PLTE', 'tRNS', 'IDAT', 'IEND'])
    const view = new DataView(png.buffer)
    expect(view.getUint32(16)).toBe(4)
    expect(view.getUint32(20)).toBe(2)
    expect(png[25]).toBe(3) // tipo de color indexado
    // CRC del IHDR correcto
    expect(view.getUint32(8 + 4 + 4 + 13)).toBe(crc32(png, 12, 12 + 4 + 13))
    // Los datos descomprimidos tienen (1 + bytes por fila) × alto
    const idatStart = png.indexOf(0x49, 33) // 'I' de IDAT tras PLTE/tRNS
    expect(idatStart).toBeGreaterThan(0)
    const chunksStart = [...pngChunks(png)]
    expect(chunksStart).toContain('IDAT')
  })

  it('descomprime a las filas esperadas', () => {
    const w = 3,
      h = 3
    const rgba = new Uint8Array(w * h * 4).fill(200)
    const png = encodePng8(rgba, w, h, 4)
    let i = 8
    let idat: Uint8Array | null = null
    while (i < png.length) {
      const len = new DataView(png.buffer, i).getUint32(0)
      if (ascii(png.subarray(i + 4, i + 8)) === 'IDAT') idat = png.subarray(i + 8, i + 8 + len)
      i += 12 + len
    }
    if (!idat) throw new Error('sin IDAT')
    const bitDepth = png[24] ?? 8
    expect(unzlibSync(idat).length).toBe(h * (1 + Math.ceil((w * bitDepth) / 8)))
  })

  it('CRC32 conocido', () => {
    expect(crc32(strToU8('123456789'))).toBe(0xcbf43926)
  })
})

describe('geometría de imagen', () => {
  it('encaja y cubre', () => {
    expect(fitRect(200, 100, 100, 100, 'contain')).toEqual({ x: 0, y: 25, width: 100, height: 50 })
    expect(fitRect(200, 100, 100, 100, 'cover')).toEqual({ x: -50, y: 0, width: 200, height: 100 })
  })
  it('resuelve reglas de redimensión', () => {
    expect(resolveResize(4000, 3000, { type: 'max', maxWidth: 1920, maxHeight: 1920 })).toEqual({
      width: 1920,
      height: 1440,
      fit: 'fill',
    })
    expect(resolveResize(800, 600, { type: 'max', maxWidth: 1920 })).toBeUndefined()
    expect(resolveResize(800, 600, { type: 'percent', percent: 50 })).toEqual({
      width: 400,
      height: 300,
      fit: 'fill',
    })
    expect(resolveResize(800, 600, { type: 'exact', width: 400, fit: 'fill' })).toEqual({
      width: 400,
      height: 300,
      fit: 'fill',
    })
    expect(resolveResize(800, 600, { type: 'exact', height: 150, fit: 'fill' })).toEqual({
      width: 200,
      height: 150,
      fit: 'fill',
    })
    expect(
      resolveResize(800, 600, { type: 'exact', width: 100, height: 100, fit: 'cover' }),
    ).toEqual({ width: 100, height: 100, fit: 'cover' })
  })
  it('recorte: centrado, límites y redimensión por esquinas', () => {
    expect(centeredRect(1600, 900, 1)).toEqual({ x: 350, y: 0, width: 900, height: 900 })
    expect(clampRect({ x: -10, y: 5000, width: 50, height: 50 }, 100, 100)).toEqual({
      x: 0,
      y: 50,
      width: 50,
      height: 50,
    })
    const r = resizeFrom({ x: 10, y: 10, width: 50, height: 50 }, 'se', 20, 5, 1, 200, 200)
    expect(r.width).toBe(r.height)
    expect(r.x).toBe(10)
    expect(
      resizeFrom({ x: 10, y: 10, width: 50, height: 50 }, 'nw', -100, -100, null, 200, 200),
    ).toEqual({ x: 0, y: 0, width: 60, height: 60 })
  })
  it('ajusta texto en líneas', () => {
    const m = { measureText: (t: string) => ({ width: t.length * 10 }) }
    expect(wrapText(m, 'uno dos tres cuatro', 75)).toEqual(['uno dos', 'tres', 'cuatro'])
    expect(wrapText(m, 'a\n\nb', 100)).toEqual(['a', '', 'b'])
    expect(wrapText(m, 'a b c d e', 10, 2)).toEqual(['a', 'b…'])
  })
})

describe('ZIP', () => {
  it('crea y lee un ZIP con nombres duplicados y rutas', async () => {
    const zip = await createZip([
      { name: 'a.txt', data: strToU8('hola') },
      { name: 'a.txt', data: strToU8('otra') },
      { name: '../../etc/passwd', data: strToU8('x') },
    ])
    const out = await readZip(zip)
    expect(Object.keys(out).sort()).toEqual(['a (2).txt', 'a.txt', 'etc/passwd'])
    expect(new TextDecoder().decode(out['a (2).txt'])).toBe('otra')
  })
  it('lista un ZIP real sin descomprimir', () => {
    const list = listZip(fixture('sample.zip'))
    expect(list.map((e) => e.name).sort()).toEqual(['datos.csv', 'docs/leeme.txt', 'img/logo.png'])
    expect(list.find((e) => e.name === 'docs/leeme.txt')?.size).toBe(18)
  })
  it('detecta ZIP cifrados y archivos que no son ZIP', () => {
    const z = zipSync({ 'a.txt': strToU8('x') })
    const enc = new Uint8Array(z)
    // marcar el bit de cifrado en la entrada del directorio central
    for (let i = 0; i < enc.length - 4; i++)
      if (enc[i] === 0x50 && enc[i + 1] === 0x4b && enc[i + 2] === 1 && enc[i + 3] === 2)
        enc[i + 8] = (enc[i + 8] ?? 0) | 1
    expect(() => listZip(enc)).toThrow(/contraseña/)
    expect(() => listZip(strToU8('no soy un zip'))).toThrow(/ZIP válido/)
  })
})

describe('inspección y metadatos', () => {
  it('genera filas hexadecimales', () => {
    const rows = hexRows(strToU8('Hola\x00\x01mundo!!!!!!!!!!'), 32)
    expect(rows[0]?.offset).toBe(32)
    expect(rows[0]?.hex.slice(0, 4)).toEqual(['48', '6F', '6C', '61'])
    expect(rows[0]?.ascii.startsWith('Hola··mundo')).toBe(true)
    expect(parseOffset('0x10')).toBe(16)
    expect(parseOffset('abc')).toBeNull()
  })
  it('agrupa metadatos y detecta riesgos de privacidad', async () => {
    const raw = (await exifr.parse(fixture('photo-exif.jpg'), {
      tiff: true,
      exif: true,
      gps: true,
      mergeOutput: false,
    })) as Record<string, unknown>
    const groups = groupMetadata(raw)
    expect(groups.map((g) => g.label)).toEqual(
      expect.arrayContaining(['Imagen y cámara', 'Ubicación (GPS)']),
    )
    expect(privacyFlags(raw)).toEqual(
      expect.arrayContaining(['Ubicación GPS', 'Marca y modelo de cámara']),
    )
    expect(formatValue(new Uint8Array(3))).toBe('3 bytes')
  })
  it('formatea duraciones', () => {
    expect(formatSeconds(65)).toBe('1:05')
    expect(formatSeconds(3725)).toBe('1:02:05')
  })
})
