export function entropyBits(poolSize: number, length: number): number {
  if (poolSize <= 1 || length <= 0) return 0
  return length * Math.log2(poolSize)
}

export type Strength = 'muy-debil' | 'debil' | 'aceptable' | 'fuerte' | 'muy-fuerte'

export function strengthOf(bits: number): { level: Strength; label: string; score: number } {
  if (bits < 40) return { level: 'muy-debil', label: 'Muy débil', score: 1 }
  if (bits < 60) return { level: 'debil', label: 'Débil', score: 2 }
  if (bits < 80) return { level: 'aceptable', label: 'Aceptable', score: 3 }
  if (bits < 110) return { level: 'fuerte', label: 'Fuerte', score: 4 }
  return { level: 'muy-fuerte', label: 'Muy fuerte', score: 5 }
}

/** Tiempo estimado para agotar la mitad del espacio a 10^11 intentos/s (ataque offline potente). */
export function crackTime(bits: number): string {
  const seconds = 2 ** bits / 2 / 1e11
  if (seconds < 1) return 'instantáneo'
  const units: [string, number][] = [
    ['millones de años', 3.15e13],
    ['años', 3.15e7],
    ['días', 86400],
    ['horas', 3600],
    ['minutos', 60],
    ['segundos', 1],
  ]
  for (const [name, s] of units) {
    if (seconds >= s) {
      const v = seconds / s
      if (name === 'millones de años' && v > 1e6) return 'más que la edad del universo'
      return `${v < 10 ? v.toFixed(1).replace('.', ',') : Math.round(v).toLocaleString('es-ES')} ${name}`
    }
  }
  return 'instantáneo'
}
