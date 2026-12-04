export interface Corners {
  tl: number
  tr: number
  br: number
  bl: number
}

/** Forma abreviada más corta válida de border-radius. */
export function radiusCss(c: Corners, unit: 'px' | '%'): string {
  const v = (n: number) => (n === 0 ? '0' : `${n}${unit}`)
  if (c.tl === c.tr && c.tr === c.br && c.br === c.bl) return v(c.tl)
  if (c.tl === c.br && c.tr === c.bl) return `${v(c.tl)} ${v(c.tr)}`
  if (c.tr === c.bl) return `${v(c.tl)} ${v(c.tr)} ${v(c.br)}`
  return `${v(c.tl)} ${v(c.tr)} ${v(c.br)} ${v(c.bl)}`
}
