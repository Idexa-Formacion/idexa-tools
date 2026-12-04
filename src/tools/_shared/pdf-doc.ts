import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage, type RGB } from 'pdf-lib'

export const A4 = { width: 595.28, height: 841.89 }

export interface DocCtx {
  doc: PDFDocument
  page: PDFPage
  font: PDFFont
  bold: PDFFont
  y: number
  margin: number
  width: number
}

export const COLORS = {
  text: rgb(0.12, 0.11, 0.14),
  muted: rgb(0.37, 0.35, 0.41),
  line: rgb(0.88, 0.86, 0.9),
  accent: rgb(0.6, 0.31, 0.66),
  soft: rgb(0.96, 0.95, 0.97),
}

/** Las fuentes estándar usan WinAnsi: se sustituyen los caracteres que no puede representar. */
export function safeText(font: PDFFont, text: string): string {
  const supported = new Set(font.getCharacterSet())
  return Array.from(
    text
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014\u2212]/g, '-')
      .replace(/[\u202F\u2009\u2007]/g, ' '),
  )
    .map((ch) => (supported.has(ch.codePointAt(0) ?? 0) || ch === '\n' ? ch : '?'))
    .join('')
}

export async function createDoc(): Promise<DocCtx> {
  const doc = await PDFDocument.create()
  doc.setCreator('Idexatools')
  doc.setProducer('Idexatools')
  const page = doc.addPage([A4.width, A4.height])
  const margin = 48
  return {
    doc,
    page,
    font: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
    y: A4.height - margin,
    margin,
    width: A4.width - margin * 2,
  }
}

export function wrap(font: PDFFont, text: string, size: number, maxWidth: number): string[] {
  const out: string[] = []
  for (const para of safeText(font, text).split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/)) {
      const cand = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(cand, size) <= maxWidth || !line) line = cand
      else {
        out.push(line)
        line = word
      }
    }
    out.push(line)
  }
  return out
}

export function ensureSpace(c: DocCtx, needed: number) {
  if (c.y - needed < c.margin) {
    c.page = c.doc.addPage([A4.width, A4.height])
    c.y = A4.height - c.margin
  }
}

export function text(
  c: DocCtx,
  value: string,
  opts: {
    x?: number
    size?: number
    bold?: boolean
    color?: RGB
    maxWidth?: number
    align?: 'left' | 'right'
    lineGap?: number
    advance?: boolean
  } = {},
) {
  const size = opts.size ?? 10
  const font = opts.bold ? c.bold : c.font
  const maxWidth = opts.maxWidth ?? c.width
  const lines = wrap(font, value, size, maxWidth)
  const lh = size * (opts.lineGap ?? 1.35)
  let y = c.y
  for (const line of lines) {
    const w = font.widthOfTextAtSize(line, size)
    const x = opts.align === 'right' ? (opts.x ?? c.margin + c.width) - w : (opts.x ?? c.margin)
    c.page.drawText(line, { x, y: y - size, size, font, color: opts.color ?? COLORS.text })
    y -= lh
  }
  if (opts.advance !== false) c.y = y
  return lines.length * lh
}

export function hr(c: DocCtx, gap = 10) {
  c.page.drawLine({
    start: { x: c.margin, y: c.y - gap / 2 },
    end: { x: c.margin + c.width, y: c.y - gap / 2 },
    thickness: 0.7,
    color: COLORS.line,
  })
  c.y -= gap
}

export interface Column {
  label: string
  width: number
  align?: 'left' | 'right'
}

/** Tabla simple con cabecera repetida en saltos de página. */
export function table(c: DocCtx, columns: Column[], rows: string[][], size = 9) {
  const totalW = columns.reduce((n, col) => n + col.width, 0)
  const scale = c.width / totalW
  const cols = columns.map((col) => ({ ...col, w: col.width * scale }))
  const pad = 5
  const header = () => {
    ensureSpace(c, size * 3)
    c.page.drawRectangle({
      x: c.margin,
      y: c.y - size * 2,
      width: c.width,
      height: size * 2,
      color: COLORS.soft,
    })
    let x = c.margin
    for (const col of cols) {
      const w = c.bold.widthOfTextAtSize(col.label, size)
      c.page.drawText(safeText(c.bold, col.label), {
        x: col.align === 'right' ? x + col.w - pad - w : x + pad,
        y: c.y - size * 1.4,
        size,
        font: c.bold,
        color: COLORS.muted,
      })
      x += col.w
    }
    c.y -= size * 2.2
  }
  header()
  for (const row of rows) {
    const wrapped = cols.map((col, i) => wrap(c.font, row[i] ?? '', size, col.w - pad * 2))
    const h = Math.max(...wrapped.map((l) => l.length)) * size * 1.3 + size * 0.6
    if (c.y - h < c.margin) {
      c.page = c.doc.addPage([A4.width, A4.height])
      c.y = A4.height - c.margin
      header()
    }
    let x = c.margin
    cols.forEach((col, i) => {
      let y = c.y - size
      for (const line of wrapped[i] ?? []) {
        const w = c.font.widthOfTextAtSize(line, size)
        c.page.drawText(line, {
          x: col.align === 'right' ? x + col.w - pad - w : x + pad,
          y,
          size,
          font: c.font,
          color: COLORS.text,
        })
        y -= size * 1.3
      }
      x += col.w
    })
    c.y -= h
    c.page.drawLine({
      start: { x: c.margin, y: c.y + 2 },
      end: { x: c.margin + c.width, y: c.y + 2 },
      thickness: 0.4,
      color: COLORS.line,
    })
  }
}

export async function embedLogo(
  c: DocCtx,
  file: File | null,
  maxW = 120,
  maxH = 50,
): Promise<{ w: number; h: number; draw: (x: number, y: number) => void } | null> {
  if (!file) return null
  const bytes = new Uint8Array(await file.arrayBuffer())
  const img = file.type === 'image/png' ? await c.doc.embedPng(bytes) : await c.doc.embedJpg(bytes)
  const s = Math.min(maxW / img.width, maxH / img.height, 1)
  const w = img.width * s
  const h = img.height * s
  return { w, h, draw: (x, y) => c.page.drawImage(img, { x, y, width: w, height: h }) }
}

/** Pie de página con numeración en todas las páginas. */
export function footer(c: DocCtx, note: string) {
  const pages = c.doc.getPages()
  pages.forEach((p, i) => {
    const t = safeText(c.font, `${note}   ·   ${i + 1}/${pages.length}`)
    p.drawText(t, { x: c.margin, y: 24, size: 7.5, font: c.font, color: COLORS.muted })
  })
}
