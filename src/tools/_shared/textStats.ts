const segmenterAvailable = typeof Intl !== 'undefined' && 'Segmenter' in Intl

/** Número de grafemas (lo que una persona percibe como caracteres: emojis, tildes combinadas…). */
export function countGraphemes(text: string): number {
  if (!text) return 0
  if (segmenterAvailable) {
    return Array.from(new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(text)).length
  }
  return Array.from(text).length
}

export function countWords(text: string): number {
  const matches = text.match(/[\p{L}\p{N}]+(?:['’\-·.][\p{L}\p{N}]+)*/gu)
  return matches ? matches.length : 0
}

export function countSentences(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  const parts = trimmed.split(/(?<=[.!?…])\s+|[\r\n]{2,}/u).filter((s) => /[\p{L}\p{N}]/u.test(s))
  return parts.length
}

export function countParagraphs(text: string): number {
  return text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
}

export function countLines(text: string): number {
  if (!text) return 0
  return text.split(/\r\n|\r|\n/).length
}

export interface TextStats {
  characters: number
  charactersNoSpaces: number
  codeUnits: number
  utf8Bytes: number
  words: number
  sentences: number
  paragraphs: number
  lines: number
  uniqueWords: number
  averageWordLength: number
}

export function analyzeText(text: string): TextStats {
  const words = text.match(/[\p{L}\p{N}]+(?:['’\-·.][\p{L}\p{N}]+)*/gu) ?? []
  const letters = words.reduce((n, w) => n + countGraphemes(w), 0)
  return {
    characters: countGraphemes(text),
    charactersNoSpaces: countGraphemes(text.replace(/\s+/gu, '')),
    codeUnits: text.length,
    utf8Bytes: new TextEncoder().encode(text).length,
    words: words.length,
    sentences: countSentences(text),
    paragraphs: countParagraphs(text),
    lines: countLines(text),
    uniqueWords: new Set(words.map((w) => w.toLocaleLowerCase('es'))).size,
    averageWordLength: words.length ? Math.round((letters / words.length) * 10) / 10 : 0,
  }
}

/** Palabras más frecuentes, ignorando palabras vacías cortas comunes en español e inglés. */
const STOPWORDS = new Set(
  'de la que el en y a los se del las un por con no una su para es al lo como más pero sus le ya o este sí porque esta entre cuando muy sin sobre también me hasta hay donde quien desde todo nos durante todos uno les ni contra otros ese eso ante ellos e esto mí antes algunos qué unos yo otro otras otra él tanto esa estos mucho quienes nada muchos cual poco ella estar estas algunas algo nosotros the and of to in is it that for on with as was at by an be this are or from'.split(
    ' ',
  ),
)

export function topWords(text: string, limit = 10): { word: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const w of text.toLocaleLowerCase('es').match(/[\p{L}\p{N}]+/gu) ?? []) {
    if (w.length < 3 || STOPWORDS.has(w)) continue
    counts.set(w, (counts.get(w) ?? 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }))
}

/** Tiempo estimado en segundos para un número de palabras a una velocidad (palabras por minuto). */
export function readingSeconds(words: number, wpm: number): number {
  if (words === 0 || wpm <= 0) return 0
  return Math.max(1, Math.round((words / wpm) * 60))
}

export function formatDuration(seconds: number): string {
  if (seconds <= 0) return '0 s'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h) return `${h} h ${m} min`
  if (m) return s ? `${m} min ${s} s` : `${m} min`
  return `${s} s`
}
