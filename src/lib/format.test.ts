import { describe, expect, it } from 'vitest'
import { formatBytes, formatRelativeTime, pluralize } from './format'
import { normalize } from './utils'

describe('format', () => {
  it('formatea bytes', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(1536)).toBe('1,5 KB')
    expect(formatBytes(200 * 1024 * 1024)).toBe('200 MB')
    expect(formatBytes(-1)).toBe('—')
  })

  it('formatea tiempo relativo en español', () => {
    const now = 1_700_000_000_000
    expect(formatRelativeTime(now - 10_000, now)).toBe('ahora mismo')
    expect(formatRelativeTime(now - 5 * 60_000, now)).toBe('hace 5 minutos')
    expect(formatRelativeTime(now - 86_400_000, now)).toBe('ayer')
  })

  it('pluraliza', () => {
    expect(pluralize(1, 'archivo', 'archivos')).toBe('1 archivo')
    expect(pluralize(3, 'archivo', 'archivos')).toBe('3 archivos')
  })

  it('normaliza acentos', () => {
    expect(normalize('  Diseño ÁÉÍ ')).toBe('diseno aei')
  })
})
