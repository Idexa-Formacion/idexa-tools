export interface MetadataGroup {
  id: string
  label: string
  entries: [string, string][]
}

const GROUP_LABELS: Record<string, string> = {
  ifd0: 'Imagen y cámara',
  exif: 'Captura (EXIF)',
  gps: 'Ubicación (GPS)',
  iptc: 'IPTC',
  xmp: 'XMP',
  icc: 'Perfil de color (ICC)',
  ifd1: 'Miniatura',
  interop: 'Interoperabilidad',
  ihdr: 'Cabecera PNG',
  jfif: 'JFIF',
}

/** Convierte un valor de metadatos en texto legible. */
export function formatValue(v: unknown): string {
  if (v === null || v === undefined) return '—'
  if (v instanceof Date) return v.toLocaleString('es-ES')
  if (v instanceof Uint8Array) return `${v.length} bytes`
  if (Array.isArray(v)) return v.length > 12 ? `${v.length} valores` : v.map(formatValue).join(', ')
  if (typeof v === 'number')
    return Number.isInteger(v) ? String(v) : v.toLocaleString('es-ES', { maximumFractionDigits: 6 })
  if (typeof v === 'object') return JSON.stringify(v).slice(0, 200)
  return String(v).slice(0, 500)
}

export function groupMetadata(raw: Record<string, unknown>): MetadataGroup[] {
  const groups: MetadataGroup[] = []
  for (const [key, value] of Object.entries(raw)) {
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      !(value instanceof Date) &&
      !(value instanceof Uint8Array)
    ) {
      const entries = Object.entries(value as Record<string, unknown>)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, formatValue(v)] as [string, string])
      if (entries.length)
        groups.push({ id: key, label: GROUP_LABELS[key] ?? key.toUpperCase(), entries })
    }
  }
  return groups
}

/** Aspectos de privacidad presentes en los metadatos. */
export function privacyFlags(raw: Record<string, unknown>): string[] {
  const flat = JSON.stringify(raw).toLowerCase()
  const flags: string[] = []
  const gps = raw.gps as Record<string, unknown> | undefined
  if (gps && (gps.latitude !== undefined || gps.GPSLatitude !== undefined))
    flags.push('Ubicación GPS')
  if (/"(make|model)"/.test(flat)) flags.push('Marca y modelo de cámara')
  if (/"(datetimeoriginal|createdate)"/.test(flat)) flags.push('Fecha y hora de captura')
  if (/"(artist|copyright|creator|author|byline)"/.test(flat)) flags.push('Autor o derechos')
  if (/"(bodyserialnumber|serialnumber|lensserialnumber)"/.test(flat)) flags.push('Número de serie')
  return flags
}
