import type { Rect } from '../_shared/image-pipeline'

export function clampRect(r: Rect, w: number, h: number): Rect {
  const width = Math.max(1, Math.min(Math.round(r.width), w))
  const height = Math.max(1, Math.min(Math.round(r.height), h))
  return {
    x: Math.round(Math.min(Math.max(0, r.x), w - width)),
    y: Math.round(Math.min(Math.max(0, r.y), h - height)),
    width,
    height,
  }
}

/** Rectángulo centrado más grande con la proporción dada. */
export function centeredRect(w: number, h: number, ratio: number | null): Rect {
  if (!ratio)
    return {
      x: Math.round(w * 0.1),
      y: Math.round(h * 0.1),
      width: Math.round(w * 0.8),
      height: Math.round(h * 0.8),
    }
  let cw = w
  let ch = w / ratio
  if (ch > h) {
    ch = h
    cw = h * ratio
  }
  return clampRect({ x: (w - cw) / 2, y: (h - ch) / 2, width: cw, height: ch }, w, h)
}

export type Handle = 'nw' | 'ne' | 'sw' | 'se'

/** Redimensiona desde una esquina manteniendo la esquina opuesta fija (y la proporción si se indica). */
export function resizeFrom(
  start: Rect,
  handle: Handle,
  dx: number,
  dy: number,
  ratio: number | null,
  w: number,
  h: number,
): Rect {
  const left = handle === 'nw' || handle === 'sw'
  const top = handle === 'nw' || handle === 'ne'
  const anchorX = left ? start.x + start.width : start.x
  const anchorY = top ? start.y + start.height : start.y
  let nw = Math.max(8, start.width + (left ? -dx : dx))
  let nh = Math.max(8, start.height + (top ? -dy : dy))
  if (ratio) {
    if (nw / nh > ratio) nw = nh * ratio
    else nh = nw / ratio
  }
  nw = Math.min(nw, left ? anchorX : w - anchorX)
  nh = Math.min(nh, top ? anchorY : h - anchorY)
  if (ratio) {
    if (nw / nh > ratio) nw = nh * ratio
    else nh = nw / ratio
  }
  return clampRect(
    { x: left ? anchorX - nw : anchorX, y: top ? anchorY - nh : anchorY, width: nw, height: nh },
    w,
    h,
  )
}
