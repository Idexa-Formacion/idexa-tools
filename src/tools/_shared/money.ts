export const eur = (n: number, currency = 'EUR') =>
  Number.isFinite(n)
    ? n.toLocaleString('es-ES', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : '—'

/** Redondeo a céntimos (half-up), como en facturación. */
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

export function parseAmount(raw: string): number {
  const s = raw.trim().replace(/\s|€/g, '')
  if (!s) return 0
  const n = Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s)
  return Number.isFinite(n) ? n : NaN
}

export interface InvoiceLine {
  description: string
  quantity: number
  price: number
  vat: number
  discount: number
}

export interface InvoiceTotals {
  lines: { base: number }[]
  byRate: { rate: number; base: number; vat: number }[]
  base: number
  vat: number
  withholding: number
  total: number
}

/** Totales de factura: base por tipo de IVA, cuotas, retención IRPF y total. */
export function invoiceTotals(lines: InvoiceLine[], withholdingRate: number): InvoiceTotals {
  const computed = lines.map((l) => ({
    base: round2(l.quantity * l.price * (1 - (l.discount || 0) / 100)),
    vat: l.vat,
  }))
  const rates = new Map<number, number>()
  for (const l of computed) rates.set(l.vat, round2((rates.get(l.vat) ?? 0) + l.base))
  const byRate = [...rates.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([rate, base]) => ({ rate, base, vat: round2((base * rate) / 100) }))
  const base = round2(byRate.reduce((n, r) => n + r.base, 0))
  const vat = round2(byRate.reduce((n, r) => n + r.vat, 0))
  const withholding = round2((base * withholdingRate) / 100)
  return {
    lines: computed,
    byRate,
    base,
    vat,
    withholding,
    total: round2(base + vat - withholding),
  }
}

const UNITS = [
  '',
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
  'trece',
  'catorce',
  'quince',
  'dieciséis',
  'diecisiete',
  'dieciocho',
  'diecinueve',
  'veinte',
  'veintiuno',
  'veintidós',
  'veintitrés',
  'veinticuatro',
  'veinticinco',
  'veintiséis',
  'veintisiete',
  'veintiocho',
  'veintinueve',
]
const TENS = [
  '',
  '',
  '',
  'treinta',
  'cuarenta',
  'cincuenta',
  'sesenta',
  'setenta',
  'ochenta',
  'noventa',
]
const HUNDREDS = [
  '',
  'ciento',
  'doscientos',
  'trescientos',
  'cuatrocientos',
  'quinientos',
  'seiscientos',
  'setecientos',
  'ochocientos',
  'novecientos',
]

function below1000(n: number): string {
  if (n === 0) return ''
  if (n === 100) return 'cien'
  const h = Math.floor(n / 100)
  const r = n % 100
  const parts: string[] = []
  if (h) parts.push(HUNDREDS[h] as string)
  if (r < 30) {
    if (r) parts.push(UNITS[r] as string)
  } else {
    const t = Math.floor(r / 10)
    const u = r % 10
    parts.push(u ? `${TENS[t]} y ${UNITS[u]}` : (TENS[t] as string))
  }
  return parts.join(' ')
}

/** Apócope delante de sustantivo: «uno» → «un», «veintiuno» → «veintiún» (veintiún mil, treinta y un euros). */
export function apocope(words: string): string {
  return words.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un')
}

/** Número entero en letras (español). */
export function integerToWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n >= 1e12) throw new RangeError('Número fuera de rango')
  if (n === 0) return 'cero'
  const millions = Math.floor(n / 1e6)
  const thousands = Math.floor((n % 1e6) / 1000)
  const rest = n % 1000
  const parts: string[] = []
  if (millions)
    parts.push(millions === 1 ? 'un millón' : `${apocope(integerToWords(millions))} millones`)
  if (thousands) parts.push(thousands === 1 ? 'mil' : `${apocope(below1000(thousands))} mil`)
  if (rest) parts.push(below1000(rest))
  return parts.join(' ')
}

/** «1.234,56 €» → «mil doscientos treinta y cuatro euros con cincuenta y seis céntimos». */
export function amountInWords(amount: number): string {
  const cents = Math.round(Math.abs(amount) * 100)
  const euros = Math.floor(cents / 100)
  const c = cents % 100
  const e =
    euros === 1
      ? 'un euro'
      : `${apocope(integerToWords(euros))}${euros % 1e6 === 0 && euros > 0 ? ' de' : ''} euros`
  return c ? `${e} con ${apocope(integerToWords(c))} ${c === 1 ? 'céntimo' : 'céntimos'}` : e
}
