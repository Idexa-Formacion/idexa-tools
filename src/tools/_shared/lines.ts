export function splitLines(text: string): string[] {
  if (text === '') return []
  return text.split(/\r\n|\r|\n/)
}

export interface DedupeOptions {
  caseSensitive: boolean
  trim: boolean
  removeEmpty: boolean
}

export function removeDuplicateLines(
  text: string,
  opts: DedupeOptions,
): { output: string; removed: number; total: number } {
  const lines = splitLines(text)
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of lines) {
    const line = opts.trim ? raw.trim() : raw
    if (opts.removeEmpty && line.trim() === '') continue
    const key = opts.caseSensitive ? line : line.toLocaleLowerCase('es')
    if (seen.has(key)) continue
    seen.add(key)
    out.push(line)
  }
  return { output: out.join('\n'), removed: lines.length - out.length, total: lines.length }
}

export type SortMode = 'alpha' | 'natural' | 'numeric' | 'length' | 'reverse' | 'shuffle'

export interface SortOptions {
  mode: SortMode
  descending: boolean
  caseSensitive: boolean
  removeEmpty: boolean
}

export function sortLines(
  text: string,
  opts: SortOptions,
  shuffleFn?: (lines: string[]) => string[],
): string {
  let lines = splitLines(text)
  if (opts.removeEmpty) lines = lines.filter((l) => l.trim() !== '')
  const collator = new Intl.Collator('es', {
    sensitivity: opts.caseSensitive ? 'variant' : 'base',
    numeric: opts.mode === 'natural',
  })
  let sorted: string[]
  switch (opts.mode) {
    case 'reverse':
      return [...lines].reverse().join('\n')
    case 'shuffle':
      return (shuffleFn ? shuffleFn(lines) : lines).join('\n')
    case 'numeric': {
      const num = (s: string) => {
        const m = s.replace(',', '.').match(/-?\d+(\.\d+)?/)
        return m ? Number(m[0]) : Number.POSITIVE_INFINITY
      }
      sorted = [...lines].sort((a, b) => num(a) - num(b) || collator.compare(a, b))
      break
    }
    case 'length':
      sorted = [...lines].sort((a, b) => a.length - b.length || collator.compare(a, b))
      break
    default:
      sorted = [...lines].sort(collator.compare)
  }
  return (opts.descending ? sorted.reverse() : sorted).join('\n')
}

export interface CleanOptions {
  trimLines: boolean
  collapseSpaces: boolean
  removeEmptyLines: boolean
  collapseEmptyLines: boolean
  removeInvisible: boolean
  normalizeQuotes: boolean
  removeLineBreaks: boolean
  stripHtml: boolean
}

export function cleanText(text: string, o: CleanOptions): string {
  let t = text.replace(/\r\n?/g, '\n')
  if (o.stripHtml) t = t.replace(/<[^>]*>/g, '')
  if (o.removeInvisible)
    t = t.replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g, '').replace(/\u00A0/g, ' ')
  if (o.normalizeQuotes)
    t = t.replace(/[\u201C\u201D\u00AB\u00BB\u201E]/g, '"').replace(/[\u2018\u2019\u201A]/g, "'")
  if (o.collapseSpaces) t = t.replace(/[ \t]+/g, ' ')
  let lines = t.split('\n')
  if (o.trimLines) lines = lines.map((l) => l.trim())
  if (o.removeEmptyLines) lines = lines.filter((l) => l.trim() !== '')
  t = lines.join('\n')
  if (o.collapseEmptyLines && !o.removeEmptyLines) t = t.replace(/\n{3,}/g, '\n\n')
  if (o.removeLineBreaks) t = t.replace(/\s*\n\s*/g, ' ')
  return t.trim() === '' ? '' : t
}
