import type { FileFormat } from '@/catalog/types'

export type FileKind =
  'image' | 'pdf' | 'data' | 'text' | 'archive' | 'audio' | 'video' | 'font' | 'unknown'

/** Cómo se ha determinado el formato, de más a menos fiable. */
export type DetectionMethod = 'signature' | 'content' | 'extension' | 'none'

export interface DetectionResult {
  format: FileFormat | null
  kind: FileKind
  label: string
  mime: string
  method: DetectionMethod
  /** La extensión del nombre no coincide con el contenido detectado. */
  extensionMismatch: boolean
  extension: string
  declaredMime: string
}

interface FormatInfo {
  kind: FileKind
  label: string
  mime: string
  extensions: string[]
}

export const FORMAT_INFO: Record<FileFormat, FormatInfo> = {
  jpg: {
    kind: 'image',
    label: 'Imagen JPEG',
    mime: 'image/jpeg',
    extensions: ['jpg', 'jpeg', 'jfif'],
  },
  png: { kind: 'image', label: 'Imagen PNG', mime: 'image/png', extensions: ['png'] },
  webp: { kind: 'image', label: 'Imagen WEBP', mime: 'image/webp', extensions: ['webp'] },
  avif: { kind: 'image', label: 'Imagen AVIF', mime: 'image/avif', extensions: ['avif'] },
  gif: { kind: 'image', label: 'Imagen GIF', mime: 'image/gif', extensions: ['gif'] },
  svg: { kind: 'image', label: 'Imagen SVG', mime: 'image/svg+xml', extensions: ['svg'] },
  pdf: { kind: 'pdf', label: 'Documento PDF', mime: 'application/pdf', extensions: ['pdf'] },
  csv: { kind: 'data', label: 'Datos CSV', mime: 'text/csv', extensions: ['csv', 'tsv'] },
  json: {
    kind: 'data',
    label: 'Datos JSON',
    mime: 'application/json',
    extensions: ['json', 'geojson'],
  },
  xml: { kind: 'data', label: 'Documento XML', mime: 'application/xml', extensions: ['xml'] },
  yaml: {
    kind: 'data',
    label: 'Datos YAML',
    mime: 'application/yaml',
    extensions: ['yaml', 'yml'],
  },
  txt: {
    kind: 'text',
    label: 'Texto plano',
    mime: 'text/plain',
    extensions: ['txt', 'log', 'text'],
  },
  md: { kind: 'text', label: 'Markdown', mime: 'text/markdown', extensions: ['md', 'markdown'] },
  html: { kind: 'text', label: 'Documento HTML', mime: 'text/html', extensions: ['html', 'htm'] },
  sql: { kind: 'text', label: 'Script SQL', mime: 'application/sql', extensions: ['sql'] },
  zip: { kind: 'archive', label: 'Archivo ZIP', mime: 'application/zip', extensions: ['zip'] },
  mp3: { kind: 'audio', label: 'Audio MP3', mime: 'audio/mpeg', extensions: ['mp3'] },
  wav: { kind: 'audio', label: 'Audio WAV', mime: 'audio/wav', extensions: ['wav'] },
  mp4: { kind: 'video', label: 'Vídeo MP4', mime: 'video/mp4', extensions: ['mp4', 'm4v'] },
  mov: { kind: 'video', label: 'Vídeo MOV', mime: 'video/quicktime', extensions: ['mov', 'qt'] },
  webm: { kind: 'video', label: 'Vídeo WEBM', mime: 'video/webm', extensions: ['webm'] },
  ttf: { kind: 'font', label: 'Fuente TrueType', mime: 'font/ttf', extensions: ['ttf'] },
  otf: { kind: 'font', label: 'Fuente OpenType', mime: 'font/otf', extensions: ['otf'] },
  woff: { kind: 'font', label: 'Fuente WOFF', mime: 'font/woff', extensions: ['woff'] },
  woff2: { kind: 'font', label: 'Fuente WOFF2', mime: 'font/woff2', extensions: ['woff2'] },
}

export const KIND_LABELS: Record<FileKind, string> = {
  image: 'Imagen',
  pdf: 'PDF',
  data: 'Datos',
  text: 'Texto',
  archive: 'Archivo comprimido',
  audio: 'Audio',
  video: 'Vídeo',
  font: 'Fuente',
  unknown: 'Desconocido',
}

/** Bytes que se leen de cada archivo para detectar su tipo. */
export const SNIFF_BYTES = 4096

const extensionIndex = new Map<string, FileFormat>()
for (const [format, info] of Object.entries(FORMAT_INFO) as [FileFormat, FormatInfo][]) {
  for (const ext of info.extensions) extensionIndex.set(ext, format)
}

export function getExtension(name: string): string {
  const dot = name.lastIndexOf('.')
  if (dot <= 0 || dot === name.length - 1) return ''
  return name.slice(dot + 1).toLowerCase()
}

function startsWith(bytes: Uint8Array, signature: readonly number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false
  return signature.every((b, i) => bytes[offset + i] === b)
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(start, start + length))
}

/** Detección por firma binaria ("magic bytes"). */
export function detectBySignature(bytes: Uint8Array): FileFormat | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'jpg'
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png'
  if (ascii(bytes, 0, 6) === 'GIF87a' || ascii(bytes, 0, 6) === 'GIF89a') return 'gif'
  if (ascii(bytes, 0, 5) === '%PDF-') return 'pdf'
  if (ascii(bytes, 0, 4) === 'RIFF') {
    const type = ascii(bytes, 8, 4)
    if (type === 'WEBP') return 'webp'
    if (type === 'WAVE') return 'wav'
  }
  if (ascii(bytes, 4, 4) === 'ftyp') {
    const brand = ascii(bytes, 8, 4)
    if (brand === 'avif' || brand === 'avis') return 'avif'
    if (brand === 'qt  ') return 'mov'
    if (/^(isom|iso[2-9]|mp4[12v]|M4V |M4VH|M4VP|avc1|dash|MSNV|3gp\d|3g2\w|f4v )$/.test(brand))
      return 'mp4'
  }
  if (startsWith(bytes, [0x1a, 0x45, 0xdf, 0xa3])) return 'webm'
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]) || startsWith(bytes, [0x50, 0x4b, 0x05, 0x06]))
    return 'zip'
  if (ascii(bytes, 0, 3) === 'ID3') return 'mp3'
  // Cabecera de trama MPEG-1/2 Layer III sin etiqueta ID3.
  if (bytes.length >= 2 && bytes[0] === 0xff && ((bytes[1] ?? 0) & 0xe6) === 0xe2) return 'mp3'
  if (ascii(bytes, 0, 4) === 'wOFF') return 'woff'
  if (ascii(bytes, 0, 4) === 'wOF2') return 'woff2'
  if (ascii(bytes, 0, 4) === 'OTTO') return 'otf'
  if (startsWith(bytes, [0x00, 0x01, 0x00, 0x00, 0x00]) || ascii(bytes, 0, 4) === 'true')
    return 'ttf'
  return null
}

/** Devuelve el texto si los bytes parecen texto UTF-8 válido (sin NUL), o null si son binarios. */
export function decodeIfText(bytes: Uint8Array, truncated: boolean): string | null {
  if (bytes.length === 0) return ''
  if (bytes.includes(0)) return null
  // Si el fragmento está truncado, un carácter multibyte puede quedar partido al final.
  const slice = truncated ? bytes.subarray(0, Math.max(0, bytes.length - 3)) : bytes
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(slice)
  } catch {
    return null
  }
}

/** Detección por contenido para formatos de texto (sin firma binaria). */
export function detectTextFormat(text: string, extension: string): FileFormat {
  const trimmed = text.replace(/^\uFEFF/, '').trimStart()
  const head = trimmed.slice(0, 1024).toLowerCase()
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!doctype svg[^>]*>\s*)?<svg[\s>]/.test(head))
    return 'svg'
  if (head.startsWith('<?xml')) return head.includes('<svg') ? 'svg' : 'xml'
  if (head.startsWith('<!doctype html') || head.startsWith('<html')) return 'html'
  if (head.startsWith('{') || head.startsWith('[')) {
    if (extension === 'json' || extension === 'geojson' || looksLikeJson(trimmed)) return 'json'
  }
  const byExt = extensionIndex.get(extension)
  if (byExt && FORMAT_INFO[byExt].kind !== 'image' && byExt !== 'pdf') {
    // Formatos de texto cuya extensión es coherente con el contenido textual.
    if (['csv', 'yaml', 'md', 'txt', 'sql', 'xml', 'html'].includes(byExt)) return byExt
  }
  if (looksLikeCsv(trimmed)) return 'csv'
  return 'txt'
}

function looksLikeJson(text: string): boolean {
  try {
    JSON.parse(text)
    return true
  } catch {
    return false
  }
}

function looksLikeCsv(text: string): boolean {
  const lines = text
    .split(/\r?\n/)
    .filter((l) => l.length > 0)
    .slice(0, 6)
  if (lines.length < 2) return false
  for (const sep of [',', ';', '\t']) {
    const counts = lines.map((l) => l.split(sep).length - 1)
    const first = counts[0] ?? 0
    if (first > 0 && counts.every((c) => c === first)) return true
  }
  return false
}

export interface DetectInput {
  bytes: Uint8Array
  name: string
  declaredMime?: string
  /** El fragmento analizado es menor que el archivo completo. */
  truncated?: boolean
}

export function detectFormat({
  bytes,
  name,
  declaredMime = '',
  truncated = false,
}: DetectInput): DetectionResult {
  const extension = getExtension(name)
  const extFormat = extensionIndex.get(extension) ?? null
  let format: FileFormat | null = detectBySignature(bytes)
  let method: DetectionMethod = format ? 'signature' : 'none'

  if (!format) {
    const text = decodeIfText(bytes, truncated)
    if (text !== null && bytes.length > 0) {
      format = detectTextFormat(text, extension)
      method = 'content'
    } else if (bytes.length === 0 && extFormat) {
      format = extFormat
      method = 'extension'
    }
  }

  const info = format ? FORMAT_INFO[format] : null
  const compatibleExt =
    !format ||
    !extension ||
    (info?.extensions.includes(extension) ?? false) ||
    // Texto genérico con extensión de texto conocida no es una incoherencia.
    (format === 'txt' && extFormat !== null && FORMAT_INFO[extFormat].kind === 'text') ||
    // Formatos basados en ZIP (docx, xlsx, epub…) no son incoherentes.
    (format === 'zip' &&
      ['docx', 'xlsx', 'pptx', 'odt', 'ods', 'epub', 'jar', 'apk'].includes(extension))

  return {
    format,
    kind: info?.kind ?? 'unknown',
    label: info?.label ?? 'Formato no reconocido',
    mime: info?.mime ?? (declaredMime || 'application/octet-stream'),
    method,
    extensionMismatch: !compatibleExt,
    extension,
    declaredMime,
  }
}

export async function readHead(file: Blob, length = SNIFF_BYTES): Promise<Uint8Array> {
  const buffer = await file.slice(0, length).arrayBuffer()
  return new Uint8Array(buffer)
}

/** Detecta el formato real de un archivo leyendo solo sus primeros bytes. */
export async function detectFile(file: File): Promise<DetectionResult> {
  const bytes = await readHead(file)
  return detectFormat({
    bytes,
    name: file.name,
    declaredMime: file.type,
    truncated: file.size > bytes.length,
  })
}
