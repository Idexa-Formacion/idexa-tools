export interface Stop {
  color: string
  position: number
}
export type GradientType = 'linear' | 'radial' | 'conic'

export function gradientCss(type: GradientType, angle: number, stops: Stop[]): string {
  const list = [...stops]
    .sort((a, b) => a.position - b.position)
    .map((s) => `${s.color} ${s.position}%`)
    .join(', ')
  if (type === 'linear') return `linear-gradient(${angle}deg, ${list})`
  if (type === 'radial') return `radial-gradient(circle, ${list})`
  return `conic-gradient(from ${angle}deg, ${list})`
}
