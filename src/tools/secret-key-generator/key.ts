import { bytesToBase64, bytesToBase64Url, bytesToHex } from '@/lib/encoding'
import { randomBytes } from '@/lib/random'

export type KeyFormat = 'hex' | 'base64' | 'base64url'

export function generateKey(bits: number, format: KeyFormat): string {
  if (bits % 8 !== 0 || bits < 64 || bits > 4096) throw new RangeError('Tamaño de clave no válido')
  const bytes = randomBytes(bits / 8)
  return format === 'hex'
    ? bytesToHex(bytes)
    : format === 'base64'
      ? bytesToBase64(bytes)
      : bytesToBase64Url(bytes)
}
