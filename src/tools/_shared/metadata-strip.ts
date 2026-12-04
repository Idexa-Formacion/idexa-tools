/**
 * Eliminación de metadatos SIN recomprimir la imagen (los píxeles no cambian).
 * - JPEG: elimina APP1 (EXIF/XMP), APP13 (IPTC), APP3-APP12, APP15 y comentarios. Conserva JFIF (APP0),
 *   el perfil de color ICC (APP2) y Adobe (APP14). Si la foto tenía orientación EXIF ≠ 1, se reescribe
 *   un EXIF mínimo con solo la orientación para que no aparezca girada.
 * - PNG: elimina tEXt, zTXt, iTXt, eXIf y tIME. Conserva los bloques de color y transparencia.
 * - WEBP: elimina los bloques EXIF y XMP y ajusta la cabecera VP8X.
 */

export interface StripResult {
  bytes: Uint8Array
  removed: string[]
  orientationKept?: number
}

const u16be = (b: Uint8Array, i: number) => ((b[i] ?? 0) << 8) | (b[i + 1] ?? 0)
const u32be = (b: Uint8Array, i: number) =>
  (((b[i] ?? 0) << 24) | ((b[i + 1] ?? 0) << 16) | ((b[i + 2] ?? 0) << 8) | (b[i + 3] ?? 0)) >>> 0
const u32le = (b: Uint8Array, i: number) =>
  ((b[i] ?? 0) | ((b[i + 1] ?? 0) << 8) | ((b[i + 2] ?? 0) << 16) | ((b[i + 3] ?? 0) << 24)) >>> 0
const ascii = (b: Uint8Array, i: number, n: number) => String.fromCharCode(...b.subarray(i, i + n))

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0)
  const out = new Uint8Array(total)
  let o = 0
  for (const p of parts) {
    out.set(p, o)
    o += p.length
  }
  return out
}

/** Lee la orientación EXIF (0x0112) de un segmento APP1, o 1 si no existe. */
export function readExifOrientation(app1: Uint8Array): number {
  // app1: contenido tras la longitud: "Exif\0\0" + TIFF
  if (ascii(app1, 0, 4) !== 'Exif') return 1
  const t = 6
  const le = ascii(app1, t, 2) === 'II'
  const r16 = (i: number) =>
    le ? (app1[t + i] ?? 0) | ((app1[t + i + 1] ?? 0) << 8) : u16be(app1, t + i)
  const r32 = (i: number) => (le ? u32le(app1, t + i) : u32be(app1, t + i))
  const ifd = r32(4)
  const count = r16(ifd)
  for (let k = 0; k < count; k++) {
    const e = ifd + 2 + k * 12
    if (r16(e) === 0x0112) {
      const v = r16(e + 8)
      return v >= 1 && v <= 8 ? v : 1
    }
  }
  return 1
}

/** Segmento APP1 EXIF mínimo con solo la orientación. */
export function minimalOrientationApp1(orientation: number): Uint8Array {
  const tiff = [
    0x4d,
    0x4d,
    0x00,
    0x2a,
    0,
    0,
    0,
    8,
    0,
    1,
    0x01,
    0x12,
    0,
    3,
    0,
    0,
    0,
    1,
    0,
    orientation,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
  ]
  const payload = [...Array.from('Exif', (c) => c.charCodeAt(0)), 0, 0, ...tiff]
  const len = payload.length + 2
  return new Uint8Array([0xff, 0xe1, len >> 8, len & 0xff, ...payload])
}

export function stripJpeg(input: Uint8Array): StripResult {
  if (input[0] !== 0xff || input[1] !== 0xd8) throw new Error('No es un JPEG válido')
  const parts: Uint8Array[] = [input.subarray(0, 2)]
  const removed: string[] = []
  let orientation = 1
  let i = 2
  let wroteOrientation = false
  while (i < input.length) {
    if (input[i] !== 0xff) throw new Error('Estructura JPEG inesperada')
    const marker = input[i + 1] ?? 0
    if (marker === 0xd9) {
      parts.push(input.subarray(i))
      break
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      parts.push(input.subarray(i, i + 2))
      i += 2
      continue
    }
    const len = u16be(input, i + 2)
    const seg = input.subarray(i, i + 2 + len)
    const body = input.subarray(i + 4, i + 2 + len)
    if (marker === 0xda) {
      // Inicio de datos de imagen: el resto se copia tal cual.
      if (orientation !== 1 && !wroteOrientation) {
        parts.push(minimalOrientationApp1(orientation))
        wroteOrientation = true
      }
      parts.push(input.subarray(i))
      break
    }
    const isApp = marker >= 0xe0 && marker <= 0xef
    const keep =
      marker === 0xe0 || marker === 0xe2 || marker === 0xee || !(isApp || marker === 0xfe)
    if (keep) {
      // Insertar la orientación tras JFIF/APP0 si procede, antes del resto de segmentos.
      if (!isApp && orientation !== 1 && !wroteOrientation) {
        parts.push(minimalOrientationApp1(orientation))
        wroteOrientation = true
      }
      parts.push(seg)
    } else {
      if (marker === 0xe1 && ascii(body, 0, 4) === 'Exif') {
        orientation = readExifOrientation(body)
        removed.push('EXIF')
      } else if (marker === 0xe1) removed.push('XMP')
      else if (marker === 0xed) removed.push('IPTC')
      else if (marker === 0xfe) removed.push('Comentario')
      else removed.push(`APP${marker - 0xe0}`)
    }
    i += 2 + len
  }
  return {
    bytes: concat(parts),
    removed: [...new Set(removed)],
    ...(orientation !== 1 ? { orientationKept: orientation } : {}),
  }
}

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
const PNG_DROP = new Set(['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME'])

export function stripPng(input: Uint8Array): StripResult {
  if (!PNG_SIG.every((b, i) => input[i] === b)) throw new Error('No es un PNG válido')
  const parts: Uint8Array[] = [input.subarray(0, 8)]
  const removed: string[] = []
  let i = 8
  while (i + 8 <= input.length) {
    const len = u32be(input, i)
    const type = ascii(input, i + 4, 4)
    const end = i + 12 + len
    if (PNG_DROP.has(type)) removed.push(type)
    else parts.push(input.subarray(i, end))
    i = end
    if (type === 'IEND') break
  }
  return { bytes: concat(parts), removed: [...new Set(removed)] }
}

export function stripWebp(input: Uint8Array): StripResult {
  if (ascii(input, 0, 4) !== 'RIFF' || ascii(input, 8, 4) !== 'WEBP')
    throw new Error('No es un WEBP válido')
  const chunks: Uint8Array[] = []
  const removed: string[] = []
  let i = 12
  while (i + 8 <= input.length) {
    const type = ascii(input, i, 4)
    const size = u32le(input, i + 4)
    const end = i + 8 + size + (size & 1)
    if (type === 'EXIF' || type === 'XMP ') removed.push(type.trim())
    else {
      const chunk = input.slice(i, Math.min(end, input.length))
      if (type === 'VP8X') chunk[8] = (chunk[8] ?? 0) & ~0x0c // borrar bits EXIF (0x08) y XMP (0x04)
      chunks.push(chunk)
    }
    i = end
  }
  const body = concat(chunks)
  const header = new Uint8Array(12)
  header.set(input.subarray(0, 4))
  const riffSize = body.length + 4
  header.set(
    [riffSize & 0xff, (riffSize >> 8) & 0xff, (riffSize >> 16) & 0xff, (riffSize >>> 24) & 0xff],
    4,
  )
  header.set(input.subarray(8, 12), 8)
  return { bytes: concat([header, body]), removed }
}

export type StrippableFormat = 'jpg' | 'png' | 'webp'

export function stripMetadata(bytes: Uint8Array, format: StrippableFormat): StripResult {
  return format === 'jpg' ? stripJpeg(bytes) : format === 'png' ? stripPng(bytes) : stripWebp(bytes)
}
