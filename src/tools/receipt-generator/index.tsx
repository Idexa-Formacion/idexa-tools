import { FileDown } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField, SelectField, TextAreaField } from '@/components/tool-kit/fields'
import { FieldRow, Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/lib/download'
import { amountInWords, eur, parseAmount } from '../_shared/money'
import { COLORS, createDoc, hr, text } from '../_shared/pdf-doc'

const METHODS = [
  'Efectivo',
  'Transferencia bancaria',
  'Tarjeta',
  'Bizum',
  'Cheque',
  'Domiciliación',
]

export default function ReceiptGenerator({ onRun }: ToolComponentProps) {
  const [number, setNumber] = useState('R-001')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [place, setPlace] = useState('Sevilla')
  const [payee, setPayee] = useState({ name: '', taxId: '' })
  const [payer, setPayer] = useState({ name: '', taxId: '' })
  const [amount, setAmount] = useState('')
  const [concept, setConcept] = useState('')
  const [method, setMethod] = useState(METHODS[0] ?? 'Efectivo')
  const value = parseAmount(amount)
  const valid = Number.isFinite(value) && value > 0

  const generate = async () => {
    if (!valid) return toast.error('Indica un importe válido.')
    if (!payee.name || !payer.name || !concept)
      return toast.error('Completa quién cobra, quién paga y el concepto.')
    const c = await createDoc()
    c.doc.setTitle(`Recibo ${number}`)
    text(c, 'RECIBO', { size: 24, bold: true, color: COLORS.accent })
    text(c, `Nº ${number}`, { size: 11, bold: true, align: 'right', advance: false })
    text(c, `Importe: ${eur(value)}`, { size: 14, bold: true })
    hr(c, 16)
    const fecha = new Date(`${date}T12:00:00`).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    text(
      c,
      `${payee.name}${payee.taxId ? `, con NIF ${payee.taxId},` : ''} declara haber recibido de ${payer.name}${payer.taxId ? `, con NIF ${payer.taxId},` : ''} la cantidad de ${amountInWords(value).toUpperCase()} (${eur(value)}) en concepto de: ${concept}.`,
      { size: 11, lineGap: 1.6 },
    )
    c.y -= 8
    text(c, `Forma de pago: ${method}.`, { size: 10 })
    c.y -= 16
    text(c, `En ${place || '________'}, a ${fecha}.`, { size: 10 })
    c.y -= 60
    c.page.drawLine({
      start: { x: c.margin, y: c.y },
      end: { x: c.margin + 200, y: c.y },
      thickness: 0.7,
      color: COLORS.muted,
    })
    c.y -= 6
    text(c, `Firma: ${payee.name}`, { size: 9, color: COLORS.muted })
    const bytes = await c.doc.save()
    downloadBlob(
      new Blob([bytes as BlobPart], { type: 'application/pdf' }),
      `recibo-${number.replace(/[^\w-]+/g, '_')}.pdf`,
    )
    onRun()
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="Recibo">
        <FieldRow>
          <InputField label="Número" value={number} onChange={(e) => setNumber(e.target.value)} />
          <InputField
            label="Fecha"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <InputField label="Lugar" value={place} onChange={(e) => setPlace(e.target.value)} />
          <SelectField
            label="Forma de pago"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            options={METHODS.map((m) => ({ value: m, label: m }))}
          />
        </FieldRow>
        <InputField
          label="Importe (€)"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          error={amount && !valid ? 'Importe no válido' : undefined}
          hint={valid ? `En letras: ${amountInWords(value)}` : undefined}
          data-testid="receipt-amount"
        />
        <TextAreaField
          label="Concepto"
          rows={2}
          value={concept}
          onChange={(e) => setConcept(e.target.value)}
          className="[&_textarea]:min-h-16"
        />
      </Panel>
      <div className="space-y-4">
        <Panel title="Quien cobra (emite el recibo)">
          <FieldRow>
            <InputField
              label="Nombre"
              value={payee.name}
              onChange={(e) => setPayee({ ...payee, name: e.target.value })}
            />
            <InputField
              label="NIF"
              value={payee.taxId}
              onChange={(e) => setPayee({ ...payee, taxId: e.target.value })}
            />
          </FieldRow>
        </Panel>
        <Panel title="Quien paga">
          <FieldRow>
            <InputField
              label="Nombre del pagador"
              value={payer.name}
              onChange={(e) => setPayer({ ...payer, name: e.target.value })}
            />
            <InputField
              label="NIF del pagador"
              value={payer.taxId}
              onChange={(e) => setPayer({ ...payer, taxId: e.target.value })}
            />
          </FieldRow>
        </Panel>
        <Button className="w-full" onClick={() => void generate()}>
          <FileDown aria-hidden /> Descargar recibo PDF
        </Button>
      </div>
    </div>
  )
}
