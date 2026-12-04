export const MAX_AUDIO_FILE = 200 * 1024 * 1024

/** Decodifica audio con Web Audio (MP3, WAV, AAC, OGG… según el navegador). */
export async function decodeAudio(file: Blob): Promise<AudioBuffer> {
  if (file.size > MAX_AUDIO_FILE) throw new Error('El archivo supera los 200 MB admitidos.')
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) throw new Error('Tu navegador no admite Web Audio.')
  const ctx = new Ctx()
  try {
    return await ctx.decodeAudioData(await file.arrayBuffer())
  } catch {
    throw new Error(
      'No se pudo decodificar el audio: formato no compatible con tu navegador o archivo dañado.',
    )
  } finally {
    void ctx.close()
  }
}

/** Mínimos y máximos por bloque para dibujar la forma de onda. */
export function computePeaks(
  data: Float32Array,
  buckets: number,
): { min: Float32Array; max: Float32Array } {
  const min = new Float32Array(buckets)
  const max = new Float32Array(buckets)
  const size = data.length / buckets
  for (let b = 0; b < buckets; b++) {
    const start = Math.floor(b * size)
    const end = Math.max(start + 1, Math.floor((b + 1) * size))
    let lo = 1
    let hi = -1
    for (let i = start; i < end && i < data.length; i++) {
      const v = data[i] ?? 0
      if (v < lo) lo = v
      if (v > hi) hi = v
    }
    min[b] = lo > hi ? 0 : lo
    max[b] = lo > hi ? 0 : hi
  }
  return { min, max }
}

export const toDb = (v: number) => (v <= 0 ? -Infinity : 20 * Math.log10(v))

/** Pico y RMS en dBFS de todos los canales. */
export function levels(channels: Float32Array[]): {
  peakDb: number
  rmsDb: number
  clipping: number
} {
  let peak = 0
  let sum = 0
  let n = 0
  let clipping = 0
  for (const ch of channels) {
    for (let i = 0; i < ch.length; i++) {
      const v = Math.abs(ch[i] ?? 0)
      if (v > peak) peak = v
      if (v >= 0.999) clipping++
      sum += v * v
      n++
    }
  }
  return { peakDb: toDb(peak), rmsDb: toDb(Math.sqrt(sum / Math.max(1, n))), clipping }
}

/** Codifica PCM de 16 bits en WAV (RIFF) intercalando canales. */
export function encodeWav(channels: Float32Array[], sampleRate: number): Uint8Array {
  const numCh = channels.length
  const frames = channels[0]?.length ?? 0
  const dataSize = frames * numCh * 2
  const buf = new ArrayBuffer(44 + dataSize)
  const v = new DataView(buf)
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF')
  v.setUint32(4, 36 + dataSize, true)
  str(8, 'WAVE')
  str(12, 'fmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, numCh, true)
  v.setUint32(24, sampleRate, true)
  v.setUint32(28, sampleRate * numCh * 2, true)
  v.setUint16(32, numCh * 2, true)
  v.setUint16(34, 16, true)
  str(36, 'data')
  v.setUint32(40, dataSize, true)
  let o = 44
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < numCh; c++) {
      const s = Math.max(-1, Math.min(1, channels[c]?.[i] ?? 0))
      v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      o += 2
    }
  }
  return new Uint8Array(buf)
}

/** Recorta un fragmento [start, end) en segundos con fundidos opcionales. */
export function sliceChannels(
  channels: Float32Array[],
  sampleRate: number,
  start: number,
  end: number,
  fadeIn = 0,
  fadeOut = 0,
): Float32Array[] {
  const a = Math.max(0, Math.floor(start * sampleRate))
  const b = Math.min(channels[0]?.length ?? 0, Math.ceil(end * sampleRate))
  const fi = Math.floor(fadeIn * sampleRate)
  const fo = Math.floor(fadeOut * sampleRate)
  return channels.map((ch) => {
    const out = ch.slice(a, b)
    for (let i = 0; i < fi && i < out.length; i++) out[i] = (out[i] ?? 0) * (i / fi)
    for (let i = 0; i < fo && i < out.length; i++) {
      const k = out.length - 1 - i
      out[k] = (out[k] ?? 0) * (i / fo)
    }
    return out
  })
}

export function bufferChannels(buf: AudioBuffer): Float32Array[] {
  return Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i))
}

export function formatTime(s: number, decimals = 1): string {
  if (!Number.isFinite(s)) return '—'
  const m = Math.floor(s / 60)
  const sec = s - m * 60
  return `${m}:${sec.toFixed(decimals).padStart(decimals ? decimals + 3 : 2, '0')}`
}
