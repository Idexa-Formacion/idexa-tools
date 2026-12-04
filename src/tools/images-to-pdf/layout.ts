export const PAGE_SIZES = {
  a4: { label: 'A4', width: 595.28, height: 841.89 },
  letter: { label: 'Carta (EE. UU.)', width: 612, height: 792 },
  a5: { label: 'A5', width: 419.53, height: 595.28 },
  fit: { label: 'Tamaño de cada imagen', width: 0, height: 0 },
} as const
export type PageSizeId = keyof typeof PAGE_SIZES

/** Calcula página y posición de una imagen (en puntos) para encajarla con márgenes. */
export function layoutImage(
  imgW: number,
  imgH: number,
  size: PageSizeId,
  orientation: 'auto' | 'portrait' | 'landscape',
  marginPt: number,
) {
  if (size === 'fit')
    return {
      pageW: imgW + marginPt * 2,
      pageH: imgH + marginPt * 2,
      x: marginPt,
      y: marginPt,
      w: imgW,
      h: imgH,
    }
  const s = PAGE_SIZES[size]
  const landscape = orientation === 'landscape' || (orientation === 'auto' && imgW > imgH)
  const pageW = landscape ? s.height : s.width
  const pageH = landscape ? s.width : s.height
  const maxW = pageW - marginPt * 2
  const maxH = pageH - marginPt * 2
  const scale = Math.min(maxW / imgW, maxH / imgH, 1e9)
  const w = imgW * scale
  const h = imgH * scale
  return { pageW, pageH, x: (pageW - w) / 2, y: (pageH - h) / 2, w, h }
}
