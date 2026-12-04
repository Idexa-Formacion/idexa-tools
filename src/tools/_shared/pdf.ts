import { PDFDocument } from 'pdf-lib'

export const MAX_PDF_FILE = 200 * 1024 * 1024

/** Abre un PDF con pdf-lib con mensajes claros para PDF cifrados o dañados. */
export async function loadPdf(bytes: Uint8Array | ArrayBuffer): Promise<PDFDocument> {
  let doc: PDFDocument
  try {
    doc = await PDFDocument.load(bytes, { updateMetadata: false })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    if (/encrypt/i.test(msg))
      throw new Error(
        'El PDF está protegido con contraseña o cifrado. Quita la protección antes de procesarlo.',
      )
    throw new Error('No se pudo leer el PDF: el archivo está dañado o no es un PDF válido.')
  }
  // pdf-lib tolera archivos truncados: sin catálogo o sin páginas legibles, el PDF está dañado.
  let pages = 0
  try {
    pages = doc.getPageCount()
  } catch {
    pages = 0
  }
  if (pages === 0)
    throw new Error('No se pudo leer el PDF: el archivo está dañado o no contiene páginas.')
  return doc
}

export async function readPdfFile(file: File): Promise<{ bytes: Uint8Array; doc: PDFDocument }> {
  if (file.size > MAX_PDF_FILE) throw new Error('El PDF supera los 200 MB admitidos.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  return { bytes, doc: await loadPdf(bytes) }
}

/**
 * Interpreta rangos de páginas en formato humano (1-indexado): «1-3, 5, 8-», «-2», «todas».
 * Devuelve índices 0-indexados, en el orden escrito, sin duplicados consecutivos.
 */
export function parsePageList(input: string, pageCount: number): number[] {
  const t = input.trim().toLowerCase()
  if (t === '' || t === 'todas' || t === 'all')
    return Array.from({ length: pageCount }, (_, i) => i)
  const out: number[] = []
  for (const raw of t.split(/[,;]/)) {
    const part = raw.trim()
    if (!part) continue
    const m = part.match(/^(\d*)\s*-\s*(\d*)$/)
    if (m) {
      const a = m[1] ? Number(m[1]) : 1
      const b = m[2] ? Number(m[2]) : pageCount
      if (a < 1 || b < 1 || a > pageCount || b > pageCount)
        throw new Error(`El rango «${part}» está fuera del documento (1-${pageCount}).`)
      const step = a <= b ? 1 : -1
      for (let i = a; step > 0 ? i <= b : i >= b; i += step) out.push(i - 1)
    } else if (/^\d+$/.test(part)) {
      const n = Number(part)
      if (n < 1 || n > pageCount)
        throw new Error(`La página ${n} no existe (el documento tiene ${pageCount}).`)
      out.push(n - 1)
    } else throw new Error(`No se entiende «${part}». Usa números y rangos como 1-3, 5, 8-.`)
  }
  return out
}

/** Grupos de páginas para dividir: «1-3; 4-6» → [[0,1,2],[3,4,5]]. */
export function parseGroups(input: string, pageCount: number): number[][] {
  return input
    .split(';')
    .map((g) => g.trim())
    .filter(Boolean)
    .map((g) => parsePageList(g, pageCount))
}

export function chunkPages(pageCount: number, size: number): number[][] {
  const out: number[][] = []
  for (let i = 0; i < pageCount; i += size)
    out.push(Array.from({ length: Math.min(size, pageCount - i) }, (_, k) => i + k))
  return out
}

export interface PageSpec {
  /** Índice en el documento original. */
  index: number
  /** Giro adicional en grados (múltiplo de 90). */
  rotate: number
}

/** Crea un PDF nuevo con las páginas indicadas (copia sin recomprimir) aplicando giros. */
export async function buildFromPages(src: PDFDocument, pages: PageSpec[]): Promise<Uint8Array> {
  const { degrees } = await import('pdf-lib')
  const out = await PDFDocument.create()
  const copied = await out.copyPages(
    src,
    pages.map((p) => p.index),
  )
  copied.forEach((page, i) => {
    const extra = pages[i]?.rotate ?? 0
    if (extra) page.setRotation(degrees((((page.getRotation().angle + extra) % 360) + 360) % 360))
    out.addPage(page)
  })
  return out.save({ useObjectStreams: true })
}

export async function mergePdfs(
  docs: { doc: PDFDocument; pages?: number[] }[],
): Promise<Uint8Array> {
  const out = await PDFDocument.create()
  for (const { doc, pages } of docs) {
    const copied = await out.copyPages(doc, pages ?? doc.getPageIndices())
    for (const p of copied) out.addPage(p)
  }
  return out.save({ useObjectStreams: true })
}

/** Reescribe el PDF con flujos de objetos y sin metadatos (optimización sin pérdida). */
export async function optimizeLossless(doc: PDFDocument): Promise<Uint8Array> {
  doc.setTitle('')
  doc.setAuthor('')
  doc.setSubject('')
  doc.setKeywords([])
  doc.setProducer('Idexatools')
  doc.setCreator('Idexatools')
  return doc.save({ useObjectStreams: true })
}
