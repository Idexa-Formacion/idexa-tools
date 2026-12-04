import { eur, invoiceTotals, type InvoiceLine } from '../_shared/money'
import { COLORS, createDoc, embedLogo, footer, hr, table, text } from '../_shared/pdf-doc'

export interface Party {
  name: string
  taxId: string
  address: string
  contact: string
}
export interface InvoiceData {
  kind: 'factura' | 'presupuesto'
  issuer: Party
  client: Party
  number: string
  date: string
  due: string
  lines: InvoiceLine[]
  withholding: number
  payment: string
  notes: string
  logo: File | null
}

const fmtDate = (iso: string) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('es-ES') : ''

export async function invoicePdf(d: InvoiceData): Promise<Uint8Array> {
  const c = await createDoc()
  const t = invoiceTotals(d.lines, d.withholding)
  c.doc.setTitle(`${d.kind === 'factura' ? 'Factura' : 'Presupuesto'} ${d.number}`)
  c.doc.setAuthor(d.issuer.name)
  const top = c.y
  const logo = await embedLogo(c, d.logo)
  if (logo) logo.draw(c.margin, top - logo.h)
  text(c, d.kind === 'factura' ? 'FACTURA' : 'PRESUPUESTO', {
    size: 22,
    bold: true,
    color: COLORS.accent,
    align: 'right',
    advance: false,
  })
  c.y = top - 30
  text(c, `Nº ${d.number}`, { size: 11, bold: true, align: 'right', advance: false })
  c.y -= 16
  text(c, `Fecha: ${fmtDate(d.date)}`, {
    size: 9,
    align: 'right',
    color: COLORS.muted,
    advance: false,
  })
  if (d.due) {
    c.y -= 13
    text(c, `${d.kind === 'factura' ? 'Vencimiento' : 'Válido hasta'}: ${fmtDate(d.due)}`, {
      size: 9,
      align: 'right',
      color: COLORS.muted,
      advance: false,
    })
  }
  c.y = Math.min(c.y - 26, top - (logo?.h ?? 0) - 20)
  const colW = c.width / 2 - 10
  const startY = c.y
  const party = (title: string, p: Party, x: number) => {
    c.y = startY
    text(c, title.toUpperCase(), { x, size: 8, bold: true, color: COLORS.muted, maxWidth: colW })
    text(c, p.name || '—', { x, size: 11, bold: true, maxWidth: colW })
    if (p.taxId) text(c, `NIF: ${p.taxId}`, { x, size: 9, maxWidth: colW })
    if (p.address) text(c, p.address, { x, size: 9, maxWidth: colW, color: COLORS.muted })
    if (p.contact) text(c, p.contact, { x, size: 9, maxWidth: colW, color: COLORS.muted })
    return c.y
  }
  const y1 = party('Emisor', d.issuer, c.margin)
  const y2 = party('Cliente', d.client, c.margin + c.width / 2 + 10)
  c.y = Math.min(y1, y2) - 18
  table(
    c,
    [
      { label: 'Descripción', width: 46 },
      { label: 'Cant.', width: 9, align: 'right' },
      { label: 'Precio', width: 14, align: 'right' },
      { label: 'Dto.', width: 8, align: 'right' },
      { label: 'IVA', width: 8, align: 'right' },
      { label: 'Importe', width: 15, align: 'right' },
    ],
    d.lines.map((l, i) => [
      l.description,
      String(l.quantity).replace('.', ','),
      eur(l.price),
      l.discount ? `${l.discount} %` : '',
      `${l.vat} %`,
      eur(t.lines[i]?.base ?? 0),
    ]),
  )
  c.y -= 10
  const right = c.margin + c.width
  const row = (label: string, value: string, bold = false) => {
    text(c, label, {
      x: right - 260,
      size: bold ? 11 : 9.5,
      bold,
      maxWidth: 160,
      color: bold ? COLORS.text : COLORS.muted,
      advance: false,
    })
    text(c, value, { size: bold ? 11 : 9.5, bold, align: 'right' })
  }
  row('Base imponible', eur(t.base))
  for (const r of t.byRate) row(`IVA ${r.rate} % sobre ${eur(r.base)}`, eur(r.vat))
  if (d.withholding) row(`Retención IRPF ${d.withholding} %`, `−${eur(t.withholding)}`)
  hr(c, 8)
  row('TOTAL', eur(t.total), true)
  c.y -= 14
  if (d.payment) {
    text(c, 'FORMA DE PAGO', { size: 8, bold: true, color: COLORS.muted })
    text(c, d.payment, { size: 9.5 })
    c.y -= 6
  }
  if (d.notes) {
    text(c, 'NOTAS', { size: 8, bold: true, color: COLORS.muted })
    text(c, d.notes, { size: 9, color: COLORS.muted })
  }
  footer(c, `${d.issuer.name}${d.issuer.taxId ? ` · NIF ${d.issuer.taxId}` : ''}`)
  return c.doc.save()
}
