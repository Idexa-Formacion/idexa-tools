import { randomChoice, randomInt } from '@/lib/random'

export interface PassphraseOptions {
  words: number
  separator: string
  capitalize: boolean
  stripAccents: boolean
  addNumber: boolean
}

export function generatePassphrase(list: readonly string[], o: PassphraseOptions): string {
  const words = Array.from({ length: o.words }, () => {
    let w = randomChoice(list)
    if (o.stripAccents) w = w.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    return o.capitalize ? w.charAt(0).toLocaleUpperCase('es') + w.slice(1) : w
  })
  if (o.addNumber) {
    const pos = randomInt(words.length + 1)
    words.splice(pos, 0, String(randomInt(100)).padStart(2, '0'))
  }
  return words.join(o.separator)
}

export function passphraseEntropy(listSize: number, o: PassphraseOptions): number {
  return o.words * Math.log2(listSize) + (o.addNumber ? Math.log2(100) + Math.log2(o.words + 1) : 0)
}
