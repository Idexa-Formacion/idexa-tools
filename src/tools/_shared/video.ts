export const MAX_VIDEO_FILE = 1024 * 1024 * 1024

export interface LoadedVideo {
  video: HTMLVideoElement
  url: string
  duration: number
  width: number
  height: number
  dispose: () => void
}

/** Carga un vídeo en un elemento <video> sin reproducirlo (solo metadatos y fotogramas). */
export function loadVideo(file: Blob): Promise<LoadedVideo> {
  if (file.size > MAX_VIDEO_FILE) return Promise.reject(new Error('El vídeo supera 1 GB.'))
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    const url = URL.createObjectURL(file)
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    const dispose = () => {
      video.removeAttribute('src')
      video.load()
      URL.revokeObjectURL(url)
    }
    const timer = setTimeout(() => {
      dispose()
      reject(new Error('El vídeo tarda demasiado en cargar.'))
    }, 20000)
    video.onloadeddata = () => {
      clearTimeout(timer)
      resolve({
        video,
        url,
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
        dispose,
      })
    }
    video.onerror = () => {
      clearTimeout(timer)
      dispose()
      reject(
        new Error('Tu navegador no puede reproducir este vídeo (formato o códec no compatible).'),
      )
    }
    video.src = url
  })
}

export function seekTo(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const t = Math.max(0, Math.min(time, Math.max(0, video.duration - 0.001)))
    if (Math.abs(video.currentTime - t) < 0.0005 && video.readyState >= 2) return resolve()
    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked)
      // Espera a que el fotograma esté pintado.
      if ('requestVideoFrameCallback' in video)
        (
          video as HTMLVideoElement & { requestVideoFrameCallback: (cb: () => void) => void }
        ).requestVideoFrameCallback(() => resolve())
      else resolve()
    }
    video.addEventListener('seeked', onSeeked)
    video.onerror = () => reject(new Error('Error al buscar en el vídeo'))
    video.currentTime = t
    // requestVideoFrameCallback puede no dispararse si el fotograma no cambia.
    setTimeout(resolve, 1500)
  })
}

export function captureFrame(
  video: HTMLVideoElement,
  width?: number,
  canvas = document.createElement('canvas'),
): HTMLCanvasElement {
  const w = width ? Math.min(width, video.videoWidth) : video.videoWidth
  const h = Math.round((video.videoHeight * w) / video.videoWidth)
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('No se pudo crear el lienzo')
  ctx.drawImage(video, 0, 0, w, h)
  return canvas
}

/** Marcas de tiempo repartidas: «cada N segundos» o «N fotogramas equidistantes». */
export function frameTimes(
  duration: number,
  mode: 'interval' | 'count',
  value: number,
  max = 300,
): number[] {
  if (!Number.isFinite(duration) || duration <= 0 || value <= 0) return []
  if (mode === 'interval') {
    const out: number[] = []
    for (let t = 0; t < duration && out.length < max; t += value)
      out.push(Math.round(t * 1000) / 1000)
    return out
  }
  const n = Math.min(max, Math.floor(value))
  return Array.from({ length: n }, (_, i) => Math.round(((duration * (i + 0.5)) / n) * 1000) / 1000)
}
