export const percentOf = (p: number, x: number) => (p / 100) * x
export const whatPercent = (x: number, y: number) => (y === 0 ? NaN : (x / y) * 100)
export const change = (from: number, to: number) =>
  from === 0 ? NaN : ((to - from) / Math.abs(from)) * 100
export const addPercent = (x: number, p: number) => x * (1 + p / 100)
export const subtractPercent = (x: number, p: number) => x * (1 - p / 100)
/** Valor original antes de aplicar un porcentaje (p. ej. base imponible a partir del total con IVA). */
export const reversePercent = (total: number, p: number) => total / (1 + p / 100)

export function fmt(n: number, decimals = 2): string {
  return Number.isFinite(n) ? n.toLocaleString('es-ES', { maximumFractionDigits: decimals }) : '—'
}
