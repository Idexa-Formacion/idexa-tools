import { randomChoice, randomInt, shuffle } from '@/lib/random'
import { entropyBits } from '../_shared/entropy'

export const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/~',
} as const
export type SetName = keyof typeof SETS
const AMBIGUOUS = /[O0oIl1|]/g

export interface PasswordOptions {
  length: number
  sets: Record<SetName, boolean>
  excludeAmbiguous: boolean
  requireEach: boolean
}

export function activeSets(o: PasswordOptions): string[] {
  return (Object.keys(SETS) as SetName[])
    .filter((k) => o.sets[k])
    .map((k) => (o.excludeAmbiguous ? SETS[k].replace(AMBIGUOUS, '') : SETS[k]))
    .filter((s) => s.length > 0)
}

export function generatePassword(o: PasswordOptions): string {
  const sets = activeSets(o)
  if (sets.length === 0) throw new Error('Selecciona al menos un tipo de carácter.')
  const pool = sets.join('')
  const chars: string[] = []
  if (o.requireEach && o.length >= sets.length)
    for (const s of sets) chars.push(randomChoice([...s]))
  while (chars.length < o.length) chars.push(pool[randomInt(pool.length)] as string)
  return shuffle(chars).join('')
}

export function passwordEntropy(o: PasswordOptions): number {
  return entropyBits(activeSets(o).join('').length, o.length)
}
