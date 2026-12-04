import {
  domFactory,
  runPipeline,
  UnsupportedFormatError,
  type OutputType,
  type PipelineOptions,
  type PipelineResult,
} from './image-pipeline'

export const RASTER_ACCEPT =
  'image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,.jpg,.jpeg,.png,.webp,.avif,.gif,.bmp'
export const MAX_IMAGE_FILE = 80 * 1024 * 1024

export const FORMAT_EXT: Record<OutputType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  png8: 'png',
}

export const FORMAT_NAME: Record<OutputType, string> = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WEBP',
  'image/avif': 'AVIF',
  png8: 'PNG (paleta)',
}

/** Tipo de salida «igual que la entrada» (GIF/BMP/AVIF de entrada se guardan como PNG si no se pueden codificar). */
export function sameFormatAs(file: File): OutputType {
  const t = file.type || ''
  if (t === 'image/jpeg' || /\.jpe?g$/i.test(file.name)) return 'image/jpeg'
  if (t === 'image/webp' || /\.webp$/i.test(file.name)) return 'image/webp'
  return 'image/png'
}

export interface DecodedImage {
  source: ImageBitmap | HTMLImageElement
  width: number
  height: number
  close: () => void
}

/** Decodifica una imagen (con la orientación EXIF aplicada). SVG se rasteriza con <img> (sin scripts). */
export async function decodeImage(file: Blob): Promise<DecodedImage> {
  const isSvg = file.type === 'image/svg+xml'
  if (!isSvg && typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() }
    } catch {
      /* se intenta con <img> */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    const width = img.naturalWidth || 1024
    const height = img.naturalHeight || 1024
    return { source: img, width, height, close: () => undefined }
  } catch {
    throw new Error(
      'No se pudo leer la imagen: el archivo está dañado o el formato no es compatible con tu navegador.',
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}

let worker: Worker | null = null
let workerBroken = false
let seq = 0
const pending = new Map<
  number,
  { resolve: (r: PipelineResult) => void; reject: (e: Error) => void }
>()

function getWorker(): Worker | null {
  if (workerBroken || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined')
    return null
  if (worker) return worker
  try {
    worker = new Worker(new URL('./image.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (
      e: MessageEvent<{
        id: number
        ok: boolean
        result?: PipelineResult
        error?: string
        name?: string
      }>,
    ) => {
      const p = pending.get(e.data.id)
      if (!p) return
      pending.delete(e.data.id)
      if (e.data.ok && e.data.result) p.resolve(e.data.result)
      else {
        const err = new Error(e.data.error ?? 'Error al procesar la imagen')
        err.name = e.data.name ?? 'Error'
        p.reject(err)
      }
    }
    worker.onerror = () => {
      workerBroken = true
      for (const p of pending.values()) p.reject(new Error('worker-failed'))
      pending.clear()
    }
    return worker
  } catch {
    workerBroken = true
    return null
  }
}

async function inMainThread(file: Blob, options: PipelineOptions): Promise<PipelineResult> {
  const img = await decodeImage(file)
  try {
    return await runPipeline(img.source, options, domFactory)
  } finally {
    img.close()
  }
}

/**
 * Procesa una imagen localmente. Usa un Web Worker con OffscreenCanvas si está disponible
 * (no bloquea la interfaz) y, si no, el hilo principal.
 */
export async function processImage(file: Blob, options: PipelineOptions): Promise<PipelineResult> {
  if (file.size > MAX_IMAGE_FILE) throw new Error('La imagen supera los 80 MB admitidos.')
  const w = file.type === 'image/svg+xml' ? null : getWorker()
  if (w) {
    try {
      return await new Promise<PipelineResult>((resolve, reject) => {
        const id = ++seq
        pending.set(id, { resolve, reject })
        w.postMessage({ id, file, options })
      })
    } catch (e) {
      const err = e as Error
      // Si el worker no puede decodificar o codificar ese formato, se reintenta en el hilo principal.
      if (err.name !== 'UnsupportedFormatError' && !/demasiado grande/.test(err.message))
        return inMainThread(file, options)
      if (err.name === 'UnsupportedFormatError') throw new UnsupportedFormatError(options.format)
      throw err
    }
  }
  return inMainThread(file, options)
}

const encodeSupport = new Map<string, Promise<boolean>>()

/** Comprueba si el navegador puede codificar un formato (p. ej. AVIF). */
export function canEncode(type: OutputType): Promise<boolean> {
  if (type === 'png8' || type === 'image/png' || type === 'image/jpeg') return Promise.resolve(true)
  let p = encodeSupport.get(type)
  if (!p) {
    p = new Promise<boolean>((resolve) => {
      const c = document.createElement('canvas')
      c.width = c.height = 2
      c.toBlob((b) => resolve(b?.type === type), type, 0.8)
    })
    encodeSupport.set(type, p)
  }
  return p
}
