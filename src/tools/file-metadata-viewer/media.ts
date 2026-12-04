/** Duración y dimensiones de audio/vídeo usando el propio navegador (sin subir nada). */
export function probeMedia(
  file: File,
): Promise<{ duration: number; width?: number; height?: number } | null> {
  const isVideo = file.type.startsWith('video/')
  const isAudio = file.type.startsWith('audio/')
  if (!isVideo && !isAudio) return Promise.resolve(null)
  return new Promise((resolve) => {
    const el = document.createElement(isVideo ? 'video' : 'audio')
    const url = URL.createObjectURL(file)
    const done = (v: { duration: number; width?: number; height?: number } | null) => {
      URL.revokeObjectURL(url)
      el.removeAttribute('src')
      resolve(v)
    }
    el.preload = 'metadata'
    el.onloadedmetadata = () =>
      done({
        duration: el.duration,
        ...(isVideo
          ? {
              width: (el as HTMLVideoElement).videoWidth,
              height: (el as HTMLVideoElement).videoHeight,
            }
          : {}),
      })
    el.onerror = () => done(null)
    setTimeout(() => done(null), 8000)
    el.src = url
  })
}

export function formatSeconds(s: number): string {
  if (!Number.isFinite(s)) return '—'
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const ss = sec.toFixed(sec < 10 && h === 0 && m === 0 ? 2 : 0).padStart(2, '0')
  return h
    ? `${h}:${String(m).padStart(2, '0')}:${ss.padStart(2, '0')}`
    : `${m}:${ss.padStart(2, '0')}`
}
