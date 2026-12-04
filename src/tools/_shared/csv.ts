import Papa from 'papaparse'

export type Delimiter = ',' | ';' | '\t' | '|'
export const DELIMITERS: { value: Delimiter | 'auto'; label: string }[] = [
  { value: 'auto', label: 'Detectar' },
  { value: ',', label: 'Coma (,)' },
  { value: ';', label: 'Punto y coma (;)' },
  { value: '\t', label: 'Tabulador' },
  { value: '|', label: 'Barra vertical (|)' },
]

export interface Table {
  headers: string[]
  rows: string[][]
  delimiter: Delimiter
  errors: string[]
}

export const MAX_CSV_FILE = 100 * 1024 * 1024

/** Decodifica bytes como UTF-8 y, si no es válido, como Windows-1252 (Excel en español). */
export function decodeText(bytes: Uint8Array): {
  text: string
  encoding: 'UTF-8' | 'Windows-1252'
} {
  try {
    return {
      text: new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^\uFEFF/, ''),
      encoding: 'UTF-8',
    }
  } catch {
    return { text: new TextDecoder('windows-1252').decode(bytes), encoding: 'Windows-1252' }
  }
}

export async function readTableFile(file: File): Promise<{ text: string; encoding: string }> {
  if (file.size > MAX_CSV_FILE) throw new Error('El archivo supera los 100 MB admitidos.')
  return decodeText(new Uint8Array(await file.arrayBuffer()))
}

/** Interpreta CSV/TSV con PapaParse (comillas, saltos de línea dentro de campos, etc.). */
export function parseCsv(
  text: string,
  opts: { delimiter?: Delimiter | 'auto'; header?: boolean } = {},
): Table {
  const res = Papa.parse<string[]>(text.replace(/^\uFEFF/, ''), {
    delimiter: opts.delimiter && opts.delimiter !== 'auto' ? opts.delimiter : '',
    delimitersToGuess: [',', ';', '\t', '|'],
    skipEmptyLines: 'greedy',
  })
  const data = res.data.map((r) => r.map((c) => (c ?? '').toString()))
  const width = Math.max(0, ...data.map((r) => r.length))
  const normalized = data.map((r) =>
    r.length < width ? [...r, ...Array<string>(width - r.length).fill('')] : r,
  )
  const header = opts.header ?? true
  const headers =
    header && normalized[0]
      ? normalized[0].map((h, i) => h.trim() || `Columna ${i + 1}`)
      : Array.from({ length: width }, (_, i) => `Columna ${i + 1}`)
  const rows = header ? normalized.slice(1) : normalized
  const errors = res.errors
    .filter((e) => e.code !== 'UndetectableDelimiter')
    .slice(0, 5)
    .map((e) => `Fila ${(e.row ?? 0) + 1}: ${e.message}`)
  return { headers, rows, delimiter: (res.meta.delimiter as Delimiter) || ',', errors }
}

export function toCsv(headers: string[], rows: string[][], delimiter: Delimiter = ','): string {
  return Papa.unparse({ fields: headers, data: rows }, { delimiter, newline: '\r\n' })
}

/** Número en formato español o internacional: «1.234,56», «1,234.56», «-3,5», «12 %». */
export function parseNumber(raw: string): number | null {
  let s = raw.trim().replace(/\s|€|\$|%/g, '')
  if (!s || !/^[-+]?[\d.,]+(e[-+]?\d+)?$/i.test(s)) return null
  const lastComma = s.lastIndexOf(',')
  const lastDot = s.lastIndexOf('.')
  if (lastComma > -1 && lastDot > -1) {
    s = lastComma > lastDot ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '')
  } else if (lastComma > -1) {
    // «1,234» con un solo grupo de 3 cifras es ambiguo: se interpreta como decimal (convención española).
    s = (s.match(/,/g) ?? []).length > 1 ? s.replace(/,/g, '') : s.replace(',', '.')
  } else if ((s.match(/\./g) ?? []).length > 1) s = s.replace(/\./g, '')
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

export type ColumnType = 'número' | 'fecha' | 'booleano' | 'texto' | 'vacía'

const DATE_RE = /^(\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2})?)?|\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4})$/

export function inferType(values: string[]): ColumnType {
  const filled = values.map((v) => v.trim()).filter(Boolean)
  if (filled.length === 0) return 'vacía'
  if (filled.every((v) => parseNumber(v) !== null)) return 'número'
  if (filled.every((v) => /^(true|false|sí|si|no|verdadero|falso)$/i.test(v))) return 'booleano'
  if (filled.every((v) => DATE_RE.test(v))) return 'fecha'
  return 'texto'
}

export interface ColumnStats {
  name: string
  type: ColumnType
  filled: number
  empty: number
  unique: number
  min?: number
  max?: number
  mean?: number
  median?: number
  sum?: number
  top: { value: string; count: number }[]
  minLength?: number
  maxLength?: number
}

export function columnStats(name: string, values: string[]): ColumnStats {
  const type = inferType(values)
  const filledValues = values.filter((v) => v.trim() !== '')
  const counts = new Map<string, number>()
  for (const v of filledValues) counts.set(v, (counts.get(v) ?? 0) + 1)
  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([value, count]) => ({ value, count }))
  const stats: ColumnStats = {
    name,
    type,
    filled: filledValues.length,
    empty: values.length - filledValues.length,
    unique: counts.size,
    top,
  }
  if (type === 'número') {
    const nums = filledValues.map((v) => parseNumber(v) as number).sort((a, b) => a - b)
    const sum = nums.reduce((a, b) => a + b, 0)
    const mid = Math.floor(nums.length / 2)
    Object.assign(stats, {
      min: nums[0],
      max: nums[nums.length - 1],
      sum,
      mean: sum / nums.length,
      median: nums.length % 2 ? nums[mid] : ((nums[mid - 1] ?? 0) + (nums[mid] ?? 0)) / 2,
    })
  } else if (filledValues.length) {
    const lens = filledValues.map((v) => v.length)
    stats.minLength = Math.min(...lens)
    stats.maxLength = Math.max(...lens)
  }
  return stats
}

export function analyzeTable(t: Table): ColumnStats[] {
  return t.headers.map((h, i) =>
    columnStats(
      h,
      t.rows.map((r) => r[i] ?? ''),
    ),
  )
}

export interface CleanOptions {
  trim: boolean
  removeEmptyRows: boolean
  removeDuplicates: boolean
  removeEmptyColumns: boolean
  collapseSpaces: boolean
}

export function cleanTable(
  t: Table,
  o: CleanOptions,
): { table: Table; removedRows: number; removedColumns: number; trimmedCells: number } {
  let trimmedCells = 0
  let rows = t.rows.map((r) =>
    r.map((c) => {
      let v = c
      if (o.trim) v = v.trim()
      if (o.collapseSpaces) v = v.replace(/\s{2,}/g, ' ')
      if (v !== c) trimmedCells++
      return v
    }),
  )
  const before = rows.length
  if (o.removeEmptyRows) rows = rows.filter((r) => r.some((c) => c.trim() !== ''))
  if (o.removeDuplicates) {
    const seen = new Set<string>()
    rows = rows.filter((r) => {
      const k = JSON.stringify(r)
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
  }
  let headers = o.trim ? t.headers.map((h) => h.trim()) : t.headers
  let removedColumns = 0
  if (o.removeEmptyColumns) {
    const keep = headers.map((_, i) => rows.some((r) => (r[i] ?? '').trim() !== ''))
    removedColumns = keep.filter((k) => !k).length
    headers = headers.filter((_, i) => keep[i])
    rows = rows.map((r) => r.filter((_, i) => keep[i]))
  }
  return {
    table: { ...t, headers, rows },
    removedRows: before - rows.length,
    removedColumns,
    trimmedCells,
  }
}

/** Convierte una tabla en objetos JSON; opcionalmente con números y booleanos tipados. */
export function tableToObjects(t: Table, typed: boolean): Record<string, unknown>[] {
  const types = typed ? analyzeTable(t).map((c) => c.type) : []
  return t.rows.map((r) =>
    Object.fromEntries(
      t.headers.map((h, i) => {
        const raw = r[i] ?? ''
        if (!typed || raw.trim() === '') return [h, typed && raw.trim() === '' ? null : raw]
        if (types[i] === 'número') return [h, parseNumber(raw)]
        if (types[i] === 'booleano') return [h, /^(true|sí|si|verdadero)$/i.test(raw.trim())]
        return [h, raw]
      }),
    ),
  )
}

/** Aplana objetos anidados con notación de puntos: {a:{b:1}} → {'a.b': 1}. */
export function flatten(
  obj: unknown,
  prefix = '',
  out: Record<string, string> = {},
): Record<string, string> {
  if (obj === null || obj === undefined) {
    if (prefix) out[prefix] = ''
    return out
  }
  if (Array.isArray(obj)) {
    if (obj.every((v) => v === null || typeof v !== 'object'))
      out[prefix] = obj.map((v) => (v === null ? '' : String(v))).join(', ')
    else obj.forEach((v, i) => flatten(v, prefix ? `${prefix}.${i}` : String(i), out))
    return out
  }
  if (typeof obj === 'object') {
    const entries = Object.entries(obj as Record<string, unknown>)
    if (entries.length === 0 && prefix) out[prefix] = ''
    for (const [k, v] of entries) flatten(v, prefix ? `${prefix}.${k}` : k, out)
    return out
  }
  out[prefix || 'valor'] = String(obj)
  return out
}

export function jsonToTable(data: unknown): { headers: string[]; rows: string[][] } {
  const list = Array.isArray(data)
    ? data
    : data && typeof data === 'object'
      ? ((Object.values(data as object).find(Array.isArray) as unknown[] | undefined) ?? [data])
      : [data]
  const flat = list.map((item) => flatten(item))
  const headers: string[] = []
  for (const f of flat) for (const k of Object.keys(f)) if (!headers.includes(k)) headers.push(k)
  return { headers, rows: flat.map((f) => headers.map((h) => f[h] ?? '')) }
}
