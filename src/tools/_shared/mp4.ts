/** Lector mínimo de cajas ISO BMFF (MP4/MOV) para obtener marca, duración, fecha, pistas y códecs. */

export interface Mp4Track {
  type: 'video' | 'audio' | 'other'
  codec: string
  width?: number
  height?: number
  sampleRate?: number
  channels?: number
}
export interface Mp4Info {
  brand: string
  compatible: string[]
  duration?: number
  created?: Date
  tracks: Mp4Track[]
}

const MAC_EPOCH = Date.UTC(1904, 0, 1)

const type4 = (v: DataView, o: number) =>
  String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3))

interface Box {
  type: string
  start: number
  size: number
  header: number
}

function boxes(v: DataView, start: number, end: number): Box[] {
  const out: Box[] = []
  let o = start
  while (o + 8 <= end) {
    let size = v.getUint32(o)
    const type = type4(v, o + 4)
    let header = 8
    if (size === 1 && o + 16 <= end) {
      size = Number(v.getBigUint64(o + 8))
      header = 16
    } else if (size === 0) size = end - o
    if (size < header || o + size > end) break
    out.push({ type, start: o, size, header })
    o += size
  }
  return out
}

const child = (v: DataView, b: Box, type: string, skip = 0) =>
  boxes(v, b.start + b.header + skip, b.start + b.size).find((x) => x.type === type)

export function parseMp4(buffer: ArrayBuffer): Mp4Info {
  const v = new DataView(buffer)
  const top = boxes(v, 0, buffer.byteLength)
  const ftyp = top.find((b) => b.type === 'ftyp')
  if (!ftyp) throw new Error('No es un archivo MP4/MOV')
  const brand = type4(v, ftyp.start + 8)
  const compatible: string[] = []
  for (let o = ftyp.start + 16; o + 4 <= ftyp.start + ftyp.size; o += 4)
    compatible.push(type4(v, o))
  const info: Mp4Info = {
    brand: brand.trim(),
    compatible: compatible.map((c) => c.trim()),
    tracks: [],
  }
  const moov = top.find((b) => b.type === 'moov')
  if (!moov) return info
  const mvhd = child(v, moov, 'mvhd')
  if (mvhd) {
    const p = mvhd.start + mvhd.header
    const ver = v.getUint8(p)
    const created = ver === 1 ? Number(v.getBigUint64(p + 4)) : v.getUint32(p + 4)
    const timescale = ver === 1 ? v.getUint32(p + 20) : v.getUint32(p + 12)
    const duration = ver === 1 ? Number(v.getBigUint64(p + 24)) : v.getUint32(p + 16)
    if (timescale) info.duration = duration / timescale
    if (created) info.created = new Date(MAC_EPOCH + created * 1000)
  }
  for (const trak of boxes(v, moov.start + moov.header, moov.start + moov.size).filter(
    (b) => b.type === 'trak',
  )) {
    const mdia = child(v, trak, 'mdia')
    const hdlr = mdia && child(v, mdia, 'hdlr')
    const handler = hdlr ? type4(v, hdlr.start + hdlr.header + 8) : ''
    const minf = mdia && child(v, mdia, 'minf')
    const stbl = minf && child(v, minf, 'stbl')
    const stsd = stbl && child(v, stbl, 'stsd')
    const entry = stsd
      ? boxes(v, stsd.start + stsd.header + 8, stsd.start + stsd.size)[0]
      : undefined
    const codec = entry?.type ?? '?'
    const track: Mp4Track = {
      type: handler === 'vide' ? 'video' : handler === 'soun' ? 'audio' : 'other',
      codec,
    }
    if (entry && track.type === 'video') {
      track.width = v.getUint16(entry.start + 8 + 24)
      track.height = v.getUint16(entry.start + 8 + 26)
    }
    if (entry && track.type === 'audio') {
      track.channels = v.getUint16(entry.start + 8 + 16)
      track.sampleRate = v.getUint32(entry.start + 8 + 24) >>> 16
    }
    info.tracks.push(track)
  }
  return info
}

/** Lee solo las cajas necesarias de un archivo grande (ftyp + moov), aunque moov esté al final. */
export async function readMp4Info(file: Blob): Promise<Mp4Info> {
  const head = new DataView(await file.slice(0, Math.min(file.size, 64)).arrayBuffer())
  if (head.byteLength < 12 || type4(head, 4) !== 'ftyp') throw new Error('No es un archivo MP4/MOV')
  const parts: ArrayBuffer[] = []
  let o = 0
  while (o + 8 <= file.size && parts.length < 64) {
    const h = new DataView(await file.slice(o, o + 16).arrayBuffer())
    let size = h.getUint32(0)
    const type = type4(h, 4)
    if (size === 1) size = Number(h.getBigUint64(8))
    else if (size === 0) size = file.size - o
    if (size < 8) break
    if (type === 'ftyp' || type === 'moov') {
      if (size > 64 * 1024 * 1024) break
      parts.push(await file.slice(o, o + size).arrayBuffer())
    }
    o += size
  }
  const total = parts.reduce((n, p) => n + p.byteLength, 0)
  const merged = new Uint8Array(total)
  let k = 0
  for (const p of parts) {
    merged.set(new Uint8Array(p), k)
    k += p.byteLength
  }
  return parseMp4(merged.buffer)
}

export const CODEC_NAMES: Record<string, string> = {
  avc1: 'H.264 / AVC',
  avc3: 'H.264 / AVC',
  hvc1: 'H.265 / HEVC',
  hev1: 'H.265 / HEVC',
  av01: 'AV1',
  vp09: 'VP9',
  mp4a: 'AAC',
  'ac-3': 'Dolby Digital (AC-3)',
  'ec-3': 'Dolby Digital Plus',
  Opus: 'Opus',
  alac: 'Apple Lossless',
  apcn: 'Apple ProRes 422',
  apch: 'Apple ProRes 422 HQ',
  mp4v: 'MPEG-4 Visual',
}
