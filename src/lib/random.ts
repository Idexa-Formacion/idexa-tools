/**
 * Aleatoriedad criptográficamente segura (Web Crypto API).
 * randomInt usa muestreo por rechazo para evitar el sesgo del módulo.
 */
export function randomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0 || maxExclusive > 2 ** 32) {
    throw new RangeError('maxExclusive debe ser un entero entre 1 y 2^32')
  }
  const limit = Math.floor(2 ** 32 / maxExclusive) * maxExclusive
  const buf = new Uint32Array(1)
  for (;;) {
    crypto.getRandomValues(buf)
    const value = buf[0] ?? 0
    if (value < limit) return value % maxExclusive
  }
}

export function randomChoice<T>(items: readonly T[]): T {
  const item = items[randomInt(items.length)]
  if (item === undefined) throw new RangeError('Lista vacía')
  return item
}

export function randomBytes(length: number): Uint8Array {
  const out = new Uint8Array(length)
  crypto.getRandomValues(out)
  return out
}

/** Baraja (Fisher–Yates) con aleatoriedad criptográfica. */
export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[a[i], a[j]] = [a[j] as T, a[i] as T]
  }
  return a
}
