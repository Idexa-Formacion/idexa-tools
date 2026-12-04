export type RedactKind = 'email' | 'phone' | 'dni' | 'iban' | 'card' | 'ip' | 'url'

export const KIND_LABEL: Record<RedactKind, string> = {
  email: 'Correos electrónicos',
  phone: 'Teléfonos',
  dni: 'DNI / NIE',
  iban: 'IBAN',
  card: 'Tarjetas bancarias',
  ip: 'Direcciones IP',
  url: 'Enlaces (URL)',
}

const DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE'

export function isValidDniNie(value: string): boolean {
  const v = value.toUpperCase().replace(/[\s-]/g, '')
  const m = v.match(/^([XYZ]?)(\d{7,8})([A-Z])$/)
  if (!m) return false
  const [, prefix = '', digits = '', letter] = m
  if (prefix && digits.length !== 7) return false
  if (!prefix && digits.length !== 8) return false
  const map: Record<string, string> = { X: '0', Y: '1', Z: '2' }
  const num = Number(`${map[prefix] ?? ''}${digits}`)
  return DNI_LETTERS[num % 23] === letter
}

export function isValidIban(value: string): boolean {
  const v = value.replace(/\s+/g, '').toUpperCase()
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(v)) return false
  const rearranged = v.slice(4) + v.slice(0, 4)
  let rem = 0
  for (const ch of rearranged) {
    const code = ch >= 'A' ? String(ch.charCodeAt(0) - 55) : ch
    for (const d of code) rem = (rem * 10 + Number(d)) % 97
  }
  return rem === 1
}

export function luhn(value: string): boolean {
  const digits = value.replace(/\D/g, '')
  if (digits.length < 13 || digits.length > 19) return false
  let sum = 0
  let double = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i])
    if (double) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    double = !double
  }
  return sum % 10 === 0
}

interface Detector {
  kind: RedactKind
  re: RegExp
  validate?: (m: string) => boolean
}

// Orden importante: lo más específico primero para que no se solapen.
const DETECTORS: Detector[] = [
  { kind: 'url', re: /\bhttps?:\/\/[^\s<>"']+/gi },
  { kind: 'email', re: /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/giu },
  {
    kind: 'iban',
    re: /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){2,7}(?:[ ]?[A-Z0-9]{1,4})?\b/g,
    validate: isValidIban,
  },
  { kind: 'card', re: /\b(?:\d[ -]?){12,18}\d\b/g, validate: luhn },
  { kind: 'dni', re: /\b(?:[XYZxyz][- ]?)?\d{7,8}[- ]?[A-Za-z]\b/g, validate: isValidDniNie },
  { kind: 'ip', re: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g },
  {
    kind: 'phone',
    re: /(?:\+|00)\d{1,3}[\s.-]?\d(?:[\s.-]?\d){7,12}\b|\b[6789]\d{2}(?:[\s.-]?\d{2,3}){2,3}\b/g,
  },
]

export type RedactStyle = 'tag' | 'block' | 'partial'

export interface RedactResult {
  output: string
  counts: Record<RedactKind, number>
}

function mask(match: string, kind: RedactKind, style: RedactStyle): string {
  if (style === 'tag') return `[${kind.toUpperCase()}]`
  if (style === 'block') return '█'.repeat(Math.min(12, Math.max(4, match.length)))
  const visible =
    kind === 'email' ? match.slice(match.indexOf('@')) : match.replace(/\s/g, '').slice(-4)
  return kind === 'email' ? `***${visible}` : `****${visible}`
}

export function redact(text: string, enabled: RedactKind[], style: RedactStyle): RedactResult {
  const counts = Object.fromEntries(Object.keys(KIND_LABEL).map((k) => [k, 0])) as Record<
    RedactKind,
    number
  >
  const spans: { start: number; end: number; kind: RedactKind; text: string }[] = []
  for (const d of DETECTORS) {
    if (!enabled.includes(d.kind)) continue
    for (const m of text.matchAll(d.re)) {
      const start = m.index ?? 0
      const end = start + m[0].length
      if (d.validate && !d.validate(m[0])) continue
      if (spans.some((s) => start < s.end && end > s.start)) continue
      spans.push({ start, end, kind: d.kind, text: m[0] })
    }
  }
  spans.sort((a, b) => a.start - b.start)
  let out = ''
  let last = 0
  for (const s of spans) {
    out += text.slice(last, s.start) + mask(s.text, s.kind, style)
    last = s.end
    counts[s.kind]++
  }
  out += text.slice(last)
  return { output: out, counts }
}
