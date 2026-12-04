import { zlibSync } from 'fflate'
import { applyPalette, quantize } from 'gifenc'
import { crc32 } from './crc32'

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length)
  const view = new DataView(out.buffer)
  view.setUint32(0, data.length)
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i)
  out.set(data, 8)
  view.setUint32(8 + data.length, crc32(out, 4, 8 + data.length))
  return out
}

/**
 * Codifica RGBA como PNG indexado (paleta de hasta 256 colores, con transparencia).
 * Es la técnica de compresión con pérdida habitual para PNG (reducción de colores).
 */
export function encodePng8(
  rgba: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  maxColors = 256,
): Uint8Array {
  const colors = Math.max(2, Math.min(256, Math.round(maxColors)))
  const palette = quantize(rgba, colors, { format: 'rgba4444' })
  const index = applyPalette(rgba, palette, 'rgba4444')
  const bitDepth = palette.length <= 2 ? 1 : palette.length <= 4 ? 2 : palette.length <= 16 ? 4 : 8
  const rowBytes = Math.ceil((width * bitDepth) / 8)
  const raw = new Uint8Array((rowBytes + 1) * height)
  for (let y = 0; y < height; y++) {
    const rowStart = y * (rowBytes + 1)
    raw[rowStart] = 0 // filtro None
    for (let x = 0; x < width; x++) {
      const v = index[y * width + x] ?? 0
      const bitPos = x * bitDepth
      const byte = rowStart + 1 + (bitPos >> 3)
      raw[byte] = (raw[byte] ?? 0) | (v << (8 - bitDepth - (bitPos & 7)))
    }
  }
  const ihdr = new Uint8Array(13)
  const v = new DataView(ihdr.buffer)
  v.setUint32(0, width)
  v.setUint32(4, height)
  ihdr.set([bitDepth, 3, 0, 0, 0], 8)
  const plte = new Uint8Array(palette.length * 3)
  const trns = new Uint8Array(palette.length)
  let hasAlpha = false
  palette.forEach((c, i) => {
    plte.set([c[0] ?? 0, c[1] ?? 0, c[2] ?? 0], i * 3)
    const a = c[3] ?? 255
    trns[i] = a
    if (a < 255) hasAlpha = true
  })
  const parts = [
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('PLTE', plte),
    ...(hasAlpha ? [chunk('tRNS', trns)] : []),
    chunk('IDAT', zlibSync(raw, { level: 9 })),
    chunk('IEND', new Uint8Array()),
  ]
  const total = parts.reduce((n, p) => n + p.length, 0)
  const out = new Uint8Array(total)
  let o = 0
  for (const p of parts) {
    out.set(p, o)
    o += p.length
  }
  return out
}
