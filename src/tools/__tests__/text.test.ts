import { describe, expect, it } from 'vitest'
import { cleanText, removeDuplicateLines, sortLines } from '../_shared/lines'
import {
  analyzeText,
  countGraphemes,
  countWords,
  formatDuration,
  readingSeconds,
  topWords,
} from '../_shared/textStats'
import { renderMarkdown } from '../_shared/markdown'
import {
  lengthFor,
  SOCIAL_LIMITS,
  weightedLength,
  splitGraphemes,
} from '../social-character-counter/limits'

describe('estadísticas de texto', () => {
  it('cuenta palabras con tildes, apóstrofos y guiones', () => {
    expect(countWords('El niño comió pan-de-molde y l’agua.')).toBe(6)
    expect(countWords('   ')).toBe(0)
  })

  it('cuenta grafemas (emojis compuestos y tildes combinadas = 1)', () => {
    expect(countGraphemes('👨‍👩‍👧')).toBe(1)
    expect(countGraphemes('é')).toBe(1)
    expect('👨‍👩‍👧'.length).toBeGreaterThan(1)
  })

  it('analiza un texto completo', () => {
    const s = analyzeText('Hola mundo. ¿Qué tal?\n\nSegundo párrafo aquí!')
    expect(s).toMatchObject({ words: 7, sentences: 3, paragraphs: 2, lines: 3, uniqueWords: 7 })
    expect(s.utf8Bytes).toBeGreaterThan(s.characters)
    expect(s.charactersNoSpaces).toBe(s.characters - 7)
  })

  it('calcula palabras frecuentes ignorando palabras vacías', () => {
    expect(topWords('formación formación de la formación online online')[0]).toEqual({
      word: 'formación',
      count: 3,
    })
  })

  it('estima tiempos de lectura', () => {
    expect(readingSeconds(230, 230)).toBe(60)
    expect(readingSeconds(0, 230)).toBe(0)
    expect(formatDuration(75)).toBe('1 min 15 s')
    expect(formatDuration(3700)).toBe('1 h 1 min')
  })
})

describe('líneas', () => {
  it('elimina duplicados conservando el orden', () => {
    expect(
      removeDuplicateLines('b\na\nB\nb\n\na ', {
        caseSensitive: true,
        trim: true,
        removeEmpty: true,
      }),
    ).toEqual({ output: 'b\na\nB', removed: 3, total: 6 })
    expect(
      removeDuplicateLines('b\nB', { caseSensitive: false, trim: false, removeEmpty: false })
        .output,
    ).toBe('b')
  })

  it('ordena de varias formas', () => {
    const base = { descending: false, caseSensitive: false, removeEmpty: true }
    expect(sortLines('pera\nÁrbol\nzorro\nárbol', { ...base, mode: 'alpha' })).toBe(
      'Árbol\nárbol\npera\nzorro',
    )
    expect(sortLines('file10\nfile2\nfile1', { ...base, mode: 'natural' })).toBe(
      'file1\nfile2\nfile10',
    )
    expect(sortLines('10 kg\n2,5 kg\n-1', { ...base, mode: 'numeric' })).toBe('-1\n2,5 kg\n10 kg')
    expect(sortLines('aaa\nb\ncc', { ...base, mode: 'length', descending: true })).toBe(
      'aaa\ncc\nb',
    )
    expect(sortLines('1\n2\n3', { ...base, mode: 'reverse' })).toBe('3\n2\n1')
    expect(sortLines('1\n2\n3', { ...base, mode: 'shuffle' }, (l) => [...l].reverse())).toBe(
      '3\n2\n1',
    )
  })

  it('limpia texto', () => {
    const opts = {
      trimLines: true,
      collapseSpaces: true,
      removeEmptyLines: false,
      collapseEmptyLines: true,
      removeInvisible: true,
      normalizeQuotes: true,
      removeLineBreaks: false,
      stripHtml: true,
    }
    expect(cleanText('  <b>Hola</b>   “mundo”\u200B \n\n\n\nfin  ', opts)).toBe(
      'Hola "mundo"\n\nfin',
    )
    expect(cleanText('a\nb', { ...opts, removeLineBreaks: true })).toBe('a b')
    expect(cleanText('   ', opts)).toBe('')
  })
})

describe('markdown', () => {
  it('renderiza Markdown y elimina scripts y manejadores', () => {
    const html = renderMarkdown(
      '# Hola\n\n<script>alert(1)</script><img src=x onerror="alert(1)">\n\n[x](javascript:alert(1))',
    )
    expect(html).toContain('<h1>Hola</h1>')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('onerror')
    expect(html).not.toContain('href="javascript')
  })
})

describe('contador para redes', () => {
  it('cuenta enlaces como 23 en X y emojis como 2', () => {
    expect(weightedLength('hola https://example.com/una/ruta/muy/larga', splitGraphemes)).toBe(
      5 + 23,
    )
    expect(weightedLength('😀', splitGraphemes)).toBe(2)
    const x = SOCIAL_LIMITS.find((l) => l.id === 'x')
    const ig = SOCIAL_LIMITS.find((l) => l.id === 'instagram')
    if (!x || !ig) throw new Error('faltan límites')
    expect(lengthFor(ig, 'café 😀')).toBe(6)
    expect(lengthFor(x, 'café 😀')).toBe(7)
  })
})
