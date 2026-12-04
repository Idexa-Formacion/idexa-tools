import { parseCsv, parseNumber, toCsv } from '../_shared/csv'
import { round2 } from '../_shared/money'

export const CATEGORIES = [
  'Desplazamiento',
  'Kilometraje',
  'Alojamiento',
  'Manutención',
  'Material',
  'Formación',
  'Otros',
] as const

export interface Expense {
  date: string
  concept: string
  category: string
  amount: number
}

export function totalsByCategory(items: Expense[]): { category: string; total: number }[] {
  const m = new Map<string, number>()
  for (const e of items) m.set(e.category, round2((m.get(e.category) ?? 0) + e.amount))
  return [...m.entries()]
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)
}

export function expensesToCsv(items: Expense[]): string {
  return toCsv(
    ['Fecha', 'Concepto', 'Categoría', 'Importe'],
    items.map((e) => [e.date, e.concept, e.category, e.amount.toFixed(2).replace('.', ',')]),
    ';',
  )
}

/** Importa un CSV con columnas Fecha, Concepto, Categoría, Importe (en cualquier orden). */
export function expensesFromCsv(text: string): Expense[] {
  const t = parseCsv(text)
  const idx = (re: RegExp) => t.headers.findIndex((h) => re.test(h.toLowerCase()))
  const di = idx(/fecha|date/)
  const ci = idx(/concepto|descrip|concept/)
  const ki = idx(/categor/)
  const ai = idx(/importe|amount|total|cantidad/)
  if (ai < 0) throw new Error('No se encuentra una columna de importe (Importe, Total o Amount).')
  return t.rows.map((r) => ({
    date: di >= 0 ? (r[di] ?? '') : '',
    concept: ci >= 0 ? (r[ci] ?? '') : '',
    category: ki >= 0 ? r[ki] || 'Otros' : 'Otros',
    amount: parseNumber(r[ai] ?? '') ?? 0,
  }))
}
