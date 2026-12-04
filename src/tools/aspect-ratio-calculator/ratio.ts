export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a))
  b = Math.abs(Math.round(b))
  while (b) [a, b] = [b, a % b]
  return a || 1
}

export function simplify(w: number, h: number): [number, number] {
  const g = gcd(w, h)
  return [Math.round(w) / g, Math.round(h) / g]
}

export const COMMON_RATIOS: [number, number, string][] = [
  [16, 9, 'Vídeo HD / YouTube'],
  [9, 16, 'Historias / Reels / TikTok'],
  [4, 3, 'Presentación clásica'],
  [3, 2, 'Fotografía 35 mm'],
  [1, 1, 'Cuadrado'],
  [4, 5, 'Instagram vertical'],
  [21, 9, 'Ultrapanorámico'],
  [1.91, 1, 'Enlace compartido (Open Graph)'],
]

/** Nombre de la proporción conocida más cercana (tolerancia 1 %). */
export function nearestNamed(w: number, h: number): string | null {
  const r = w / h
  for (const [a, b, name] of COMMON_RATIOS)
    if (Math.abs(r - a / b) / (a / b) < 0.01) return `${a}:${b} · ${name}`
  return null
}
