export interface ParsedTime {
  date: Date
  detected: 'seconds' | 'milliseconds' | 'microseconds' | 'iso' | 'text'
}

/** Interpreta marcas Unix (s, ms, µs) o fechas en texto (ISO 8601, RFC 2822). */
export function parseTimestamp(input: string): ParsedTime | null {
  const t = input.trim()
  if (!t) return null
  if (/^-?\d+(\.\d+)?$/.test(t)) {
    const n = Number(t)
    const abs = Math.abs(n)
    if (abs < 1e11) return { date: new Date(n * 1000), detected: 'seconds' }
    if (abs < 1e14) return { date: new Date(n), detected: 'milliseconds' }
    return { date: new Date(n / 1000), detected: 'microseconds' }
  }
  const d = new Date(t)
  if (Number.isNaN(d.getTime())) return null
  return { date: d, detected: /^\d{4}-\d{2}-\d{2}/.test(t) ? 'iso' : 'text' }
}

export function relativeFrom(date: Date, now = Date.now()): string {
  const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
  const diff = (date.getTime() - now) / 1000
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
    ['second', 1],
  ]
  for (const [unit, secs] of units)
    if (Math.abs(diff) >= secs || unit === 'second')
      return rtf.format(Math.round(diff / secs), unit)
  return ''
}

export function formats(date: Date, timeZone: string) {
  const ms = date.getTime()
  return {
    seconds: String(Math.floor(ms / 1000)),
    milliseconds: String(ms),
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: new Intl.DateTimeFormat('es-ES', {
      dateStyle: 'full',
      timeStyle: 'long',
      timeZone,
    }).format(date),
  }
}
