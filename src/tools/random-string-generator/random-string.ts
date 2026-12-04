import { randomInt } from '@/lib/random'

export const ALPHABETS = {
  alnum: {
    label: 'Alfanumérico (a-z, A-Z, 0-9)',
    chars: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
  },
  lower: { label: 'Minúsculas y números', chars: 'abcdefghijklmnopqrstuvwxyz0123456789' },
  hex: { label: 'Hexadecimal (0-9, a-f)', chars: '0123456789abcdef' },
  digits: { label: 'Solo números', chars: '0123456789' },
  base32: { label: 'Base32 (RFC 4648)', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567' },
  urlsafe: {
    label: 'URL-safe (a-z, A-Z, 0-9, - _)',
    chars: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_',
  },
  custom: { label: 'Personalizado', chars: '' },
} as const
export type AlphabetId = keyof typeof ALPHABETS

export function uniqueChars(s: string): string {
  return [...new Set(Array.from(s))].join('')
}

export function randomString(alphabet: string, length: number): string {
  const chars = Array.from(uniqueChars(alphabet))
  if (chars.length < 2) throw new Error('El alfabeto debe tener al menos 2 caracteres distintos.')
  let out = ''
  for (let i = 0; i < length; i++) out += chars[randomInt(chars.length)]
  return out
}
