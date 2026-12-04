export interface Shadow {
  x: number
  y: number
  blur: number
  spread: number
  color: string
  opacity: number
  inset: boolean
}

export function hexToRgba(hex: string, opacity: number): string {
  const h = hex.replace('#', '')
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16)
  return `rgb(${n(0)} ${n(2)} ${n(4)} / ${Math.round(opacity * 100) / 100})`
}

export function shadowCss(layers: Shadow[]): string {
  return layers
    .map(
      (s) =>
        `${s.inset ? 'inset ' : ''}${s.x}px ${s.y}px ${s.blur}px ${s.spread}px ${hexToRgba(s.color, s.opacity)}`,
    )
    .join(', ')
}
