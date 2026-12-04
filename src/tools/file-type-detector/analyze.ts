import { detectFormat, readHead, SNIFF_BYTES, type DetectionResult } from '@/features/files/detect'

export interface FileReport extends DetectionResult {
  name: string
  size: number
  lastModified: string
  /** Primeros 16 bytes en hexadecimal. */
  headHex: string
}

export function toHex(bytes: Uint8Array, count = 16): string {
  return Array.from(bytes.subarray(0, count), (b) =>
    b.toString(16).padStart(2, '0').toUpperCase(),
  ).join(' ')
}

export async function analyzeFile(file: File): Promise<FileReport> {
  const bytes = await readHead(file, SNIFF_BYTES)
  const detection = detectFormat({
    bytes,
    name: file.name,
    declaredMime: file.type,
    truncated: file.size > bytes.length,
  })
  return {
    ...detection,
    name: file.name,
    size: file.size,
    lastModified: new Date(file.lastModified).toISOString(),
    headHex: toHex(bytes),
  }
}

/** Informe JSON descargable/copiable con los resultados. */
export function buildReport(reports: FileReport[]): string {
  return JSON.stringify(
    {
      generator: 'Idexatools · Detector de tipo de archivo',
      generatedAt: new Date().toISOString(),
      files: reports.map((r) => ({
        name: r.name,
        size: r.size,
        lastModified: r.lastModified,
        detectedFormat: r.format,
        detectedMime: r.mime,
        declaredMime: r.declaredMime || null,
        extension: r.extension || null,
        method: r.method,
        extensionMismatch: r.extensionMismatch,
        headHex: r.headHex,
      })),
    },
    null,
    2,
  )
}
