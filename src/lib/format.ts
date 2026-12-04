const UNITS = ['B', 'KB', 'MB', 'GB'] as const

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024
    unit++
  }
  return `${value.toLocaleString('es-ES', { maximumFractionDigits: value < 10 ? 1 : 0 })} ${UNITS[unit]}`
}

const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })

export function formatRelativeTime(timestamp: number, now: number = Date.now()): string {
  const diff = Math.round((timestamp - now) / 1000)
  const abs = Math.abs(diff)
  if (abs < 45) return 'ahora mismo'
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour')
  if (abs < 86400 * 7) return rtf.format(Math.round(diff / 86400), 'day')
  return new Date(timestamp).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count.toLocaleString('es-ES')} ${count === 1 ? singular : plural}`
}
