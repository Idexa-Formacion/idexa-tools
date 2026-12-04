import { encodePng8 } from './png8'

export type OutputType = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/avif' | 'png8'

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface PipelineOptions {
  crop?: Rect
  rotate?: 0 | 90 | 180 | 270
  flipH?: boolean
  flipV?: boolean
  resize?: { width: number; height: number; fit: 'fill' | 'contain' | 'cover' }
  /** Regla relativa que se resuelve con las dimensiones reales (tras recorte y giro). */
  resizeRule?: ResizeRule
  /** Fondo para formatos sin transparencia o para el modo contain. */
  background?: string
  format: OutputType
  quality?: number
  colors?: number
}

export type ResizeRule =
  | { type: 'max'; maxWidth?: number; maxHeight?: number }
  | { type: 'percent'; percent: number }
  | { type: 'exact'; width?: number; height?: number; fit: 'fill' | 'contain' | 'cover' }

/** Convierte una regla de redimensión en dimensiones concretas, sin ampliar en el modo «máximo». */
export function resolveResize(
  w: number,
  h: number,
  rule: ResizeRule,
): { width: number; height: number; fit: 'fill' | 'contain' | 'cover' } | undefined {
  if (rule.type === 'percent') {
    const f = rule.percent / 100
    return {
      width: Math.max(1, Math.round(w * f)),
      height: Math.max(1, Math.round(h * f)),
      fit: 'fill',
    }
  }
  if (rule.type === 'max') {
    const sx = rule.maxWidth ? rule.maxWidth / w : Infinity
    const sy = rule.maxHeight ? rule.maxHeight / h : Infinity
    const s = Math.min(sx, sy, 1)
    if (s >= 1) return undefined
    return {
      width: Math.max(1, Math.round(w * s)),
      height: Math.max(1, Math.round(h * s)),
      fit: 'fill',
    }
  }
  const { width, height, fit } = rule
  if (width && height) return { width, height, fit }
  if (width) return { width, height: Math.max(1, Math.round((h * width) / w)), fit: 'fill' }
  if (height) return { width: Math.max(1, Math.round((w * height) / h)), height, fit: 'fill' }
  return undefined
}

export interface PipelineResult {
  blob: Blob
  width: number
  height: number
}

/** Límite de píxeles para evitar agotar la memoria del navegador (≈ 100 megapíxeles). */
export const MAX_PIXELS = 100_000_000

type AnyCanvas = OffscreenCanvas | HTMLCanvasElement
type AnyCtx = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D
type Source = CanvasImageSource & { width: number; height: number }

export type CanvasFactory = (w: number, h: number) => AnyCanvas

export const offscreenFactory: CanvasFactory = (w, h) => new OffscreenCanvas(w, h)
export const domFactory: CanvasFactory = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

function ctx2d(c: AnyCanvas): AnyCtx {
  const ctx = c.getContext('2d') as AnyCtx | null
  if (!ctx) throw new Error('El navegador no permite crear un lienzo 2D')
  return ctx
}

/** Calcula el rectángulo destino para encajar (contain) o cubrir (cover). */
export function fitRect(
  sw: number,
  sh: number,
  dw: number,
  dh: number,
  fit: 'fill' | 'contain' | 'cover',
): Rect {
  if (fit === 'fill') return { x: 0, y: 0, width: dw, height: dh }
  const scale = fit === 'contain' ? Math.min(dw / sw, dh / sh) : Math.max(dw / sw, dh / sh)
  const w = sw * scale
  const h = sh * scale
  return { x: (dw - w) / 2, y: (dh - h) / 2, width: w, height: h }
}

export function outputSize(
  srcW: number,
  srcH: number,
  o: Omit<PipelineOptions, 'format'>,
): { width: number; height: number } {
  let w = o.crop ? o.crop.width : srcW
  let h = o.crop ? o.crop.height : srcH
  if (o.rotate === 90 || o.rotate === 270) [w, h] = [h, w]
  if (o.resize) return { width: Math.round(o.resize.width), height: Math.round(o.resize.height) }
  return { width: Math.round(w), height: Math.round(h) }
}

/** Dibuja la imagen aplicando recorte, giro, volteo y redimensión. */
export function render(source: Source, o: PipelineOptions, factory: CanvasFactory): AnyCanvas {
  if (source.width * source.height > MAX_PIXELS)
    throw new Error(
      'La imagen es demasiado grande para procesarla en el navegador (máx. 100 megapíxeles).',
    )
  const crop = o.crop ?? { x: 0, y: 0, width: source.width, height: source.height }
  // 1) recorte + giro + volteo
  const rot = o.rotate ?? 0
  const swap = rot === 90 || rot === 270
  const tw = Math.max(1, Math.round(swap ? crop.height : crop.width))
  const th = Math.max(1, Math.round(swap ? crop.width : crop.height))
  const stage = factory(tw, th)
  const sctx = ctx2d(stage)
  sctx.imageSmoothingQuality = 'high'
  sctx.translate(tw / 2, th / 2)
  sctx.rotate((rot * Math.PI) / 180)
  sctx.scale(o.flipH ? -1 : 1, o.flipV ? -1 : 1)
  sctx.drawImage(
    source,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    -crop.width / 2,
    -crop.height / 2,
    crop.width,
    crop.height,
  )
  const resize = o.resize ?? (o.resizeRule ? resolveResize(tw, th, o.resizeRule) : undefined)
  if (!resize) return flatten(stage, o, factory)
  // 2) redimensión (en pasos de 1/2 para mejor calidad al reducir mucho)
  const dw = Math.max(1, Math.round(resize.width))
  const dh = Math.max(1, Math.round(resize.height))
  if (dw * dh > MAX_PIXELS)
    throw new Error('Las dimensiones de salida son demasiado grandes (máx. 100 megapíxeles).')
  let current: AnyCanvas = stage
  const target = fitRect(tw, th, dw, dh, resize.fit)
  while (current.width / 2 > target.width && current.height / 2 > target.height) {
    const half = factory(Math.round(current.width / 2), Math.round(current.height / 2))
    const hctx = ctx2d(half)
    hctx.imageSmoothingQuality = 'high'
    hctx.drawImage(current, 0, 0, half.width, half.height)
    current = half
  }
  const out = factory(dw, dh)
  const octx = ctx2d(out)
  if (o.background && resize.fit === 'contain') {
    octx.fillStyle = o.background
    octx.fillRect(0, 0, dw, dh)
  }
  octx.imageSmoothingQuality = 'high'
  octx.drawImage(current, target.x, target.y, target.width, target.height)
  return flatten(out, o, factory)
}

/** JPEG no admite transparencia: se compone sobre el color de fondo. */
function flatten(c: AnyCanvas, o: PipelineOptions, factory: CanvasFactory): AnyCanvas {
  if (o.format !== 'image/jpeg') return c
  const out = factory(c.width, c.height)
  const ctx = ctx2d(out)
  ctx.fillStyle = o.background ?? '#ffffff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(c, 0, 0)
  return out
}

export async function encode(c: AnyCanvas, o: PipelineOptions): Promise<Blob> {
  if (o.format === 'png8') {
    const data = ctx2d(c).getImageData(0, 0, c.width, c.height).data
    return new Blob([encodePng8(data, c.width, c.height, o.colors ?? 256) as BlobPart], {
      type: 'image/png',
    })
  }
  const quality = o.quality ?? 0.85
  const blob =
    'convertToBlob' in c
      ? await c.convertToBlob({ type: o.format, quality })
      : await new Promise<Blob>((resolve, reject) =>
          (c as HTMLCanvasElement).toBlob(
            (b) => (b ? resolve(b) : reject(new Error('No se pudo codificar la imagen'))),
            o.format,
            quality,
          ),
        )
  if (blob.type !== o.format) throw new UnsupportedFormatError(o.format)
  return blob
}

export class UnsupportedFormatError extends Error {
  constructor(public format: string) {
    super(`Tu navegador no puede exportar a ${format.replace('image/', '').toUpperCase()}.`)
    this.name = 'UnsupportedFormatError'
  }
}

export async function runPipeline(
  source: Source,
  o: PipelineOptions,
  factory: CanvasFactory,
): Promise<PipelineResult> {
  const canvas = render(source, o, factory)
  const blob = await encode(canvas, o)
  return { blob, width: canvas.width, height: canvas.height }
}
