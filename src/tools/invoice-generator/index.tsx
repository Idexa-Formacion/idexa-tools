import { FileDown, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import {
  CheckboxField,
  InputField,
  Segmented,
  SelectField,
  TextAreaField,
} from '@/components/tool-kit/fields'
import { FieldRow, Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/lib/download'
import { eur, invoiceTotals, type InvoiceLine } from '../_shared/money'
import { invoicePdf, type InvoiceData, type Party } from './pdf'

const STORE = 'idexatools:invoice-issuer'
const today = () => new Date().toISOString().slice(0, 10)
const plus30 = () => new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10)
const emptyParty: Party = { name: '', taxId: '', address: '', contact: '' }
const VAT = [21, 10, 4, 0]

function loadIssuer(): Party | null {
  try {
    const raw = localStorage.getItem(STORE)
    return raw ? (JSON.parse(raw) as Party) : null
  } catch {
    return null
  }
}

function PartyFields({
  title,
  value,
  onChange,
}: {
  title: string
  value: Party
  onChange: (p: Party) => void
}) {
  const set = (k: keyof Party) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...value, [k]: e.target.value })
  return (
    <Panel title={title}>
      <InputField label="Nombre o razón social" value={value.name} onChange={set('name')} />
      <InputField label="NIF / CIF" value={value.taxId} onChange={set('taxId')} />
      <TextAreaField
        label="Dirección"
        rows={2}
        value={value.address}
        onChange={set('address')}
        className="[&_textarea]:min-h-16"
      />
      <InputField label="Email o teléfono" value={value.contact} onChange={set('contact')} />
    </Panel>
  )
}

export default function InvoiceGenerator({ onRun }: ToolComponentProps) {
  const [stored] = useState(loadIssuer)
  const [kind, setKind] = useState<'factura' | 'presupuesto'>('factura')
  const [issuer, setIssuer] = useState<Party>(stored ?? emptyParty)
  const [remember, setRemember] = useState(stored !== null)
  const [client, setClient] = useState<Party>(emptyParty)
  const [number, setNumber] = useState(`${new Date().getFullYear()}-001`)
  const [date, setDate] = useState(today)
  const [due, setDue] = useState(plus30)
  const [lines, setLines] = useState<InvoiceLine[]>([
    {
      description: 'Curso de formación «Claude aplicado a Excel» (60 h)',
      quantity: 1,
      price: 600,
      vat: 21,
      discount: 0,
    },
  ])
  const [withholding, setWithholding] = useState(0)
  const [payment, setPayment] = useState('')
  const [notes, setNotes] = useState('')
  const [logo, setLogo] = useState<File | null>(null)
  const totals = useMemo(() => invoiceTotals(lines, withholding), [lines, withholding])

  useEffect(() => {
    try {
      if (remember) localStorage.setItem(STORE, JSON.stringify(issuer))
      else localStorage.removeItem(STORE)
    } catch {
      /* almacenamiento no disponible */
    }
  }, [remember, issuer])

  const setLine = (i: number, patch: Partial<InvoiceLine>) =>
    setLines((all) => all.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  const num = (v: string) => Number(v.replace(',', '.')) || 0

  const generate = async () => {
    if (!issuer.name || !client.name)
      return toast.error('Indica al menos el nombre del emisor y del cliente.')
    if (lines.length === 0) return toast.error('Añade al menos una línea.')
    const data: InvoiceData = {
      kind,
      issuer,
      client,
      number,
      date,
      due,
      lines,
      withholding,
      payment,
      notes,
      logo,
    }
    const bytes = await invoicePdf(data)
    downloadBlob(
      new Blob([bytes as BlobPart], { type: 'application/pdf' }),
      `${kind}-${number.replace(/[^\w-]+/g, '_')}.pdf`,
    )
    onRun()
  }

  return (
    <div className="space-y-4">
      <Panel>
        <div className="flex flex-wrap items-end gap-4">
          <Segmented
            label="Documento"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'factura', label: 'Factura' },
              { value: 'presupuesto', label: 'Presupuesto' },
            ]}
          />
          <InputField
            label="Número"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            className="w-40"
          />
          <InputField
            label="Fecha"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-44"
          />
          <InputField
            label={kind === 'factura' ? 'Vencimiento' : 'Válido hasta'}
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className="w-44"
          />
          <label className="border-border bg-surface hover:bg-surface-2 inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-[13px] font-medium shadow-xs">
            <ImagePlus className="size-4" aria-hidden /> {logo ? logo.name : 'Logotipo (PNG/JPG)'}
            <input
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={(e) => setLogo(e.target.files?.[0] ?? null)}
            />
          </label>
          {logo && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Quitar logotipo"
              onClick={() => setLogo(null)}
            >
              <X aria-hidden />
            </Button>
          )}
        </div>
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <PartyFields title="Emisor (tus datos)" value={issuer} onChange={setIssuer} />
          <CheckboxField
            label="Recordar mis datos de emisor en este navegador"
            hint="Se guardan solo en este dispositivo (localStorage). Desmárcalo para borrarlos."
            checked={remember}
            onChange={setRemember}
          />
        </div>
        <PartyFields title="Cliente" value={client} onChange={setClient} />
      </div>
      <Panel
        title="Conceptos"
        actions={
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              setLines((l) => [
                ...l,
                { description: '', quantity: 1, price: 0, vat: 21, discount: 0 },
              ])
            }
          >
            <Plus aria-hidden /> Añadir línea
          </Button>
        }
      >
        <div className="space-y-3">
          {lines.map((l, i) => (
            <div
              key={i}
              className="border-border grid items-end gap-2 rounded-md border p-3 sm:grid-cols-[1fr_5rem_7rem_5rem_6rem_auto]"
              data-testid="invoice-line"
            >
              <InputField
                label="Descripción"
                value={l.description}
                onChange={(e) => setLine(i, { description: e.target.value })}
              />
              <InputField
                label="Cantidad"
                inputMode="decimal"
                value={String(l.quantity)}
                onChange={(e) => setLine(i, { quantity: num(e.target.value) })}
              />
              <InputField
                label="Precio (€)"
                inputMode="decimal"
                value={String(l.price)}
                onChange={(e) => setLine(i, { price: num(e.target.value) })}
              />
              <InputField
                label="Dto. %"
                inputMode="decimal"
                value={String(l.discount)}
                onChange={(e) => setLine(i, { discount: num(e.target.value) })}
              />
              <SelectField
                label="IVA"
                value={String(l.vat)}
                onChange={(e) => setLine(i, { vat: Number(e.target.value) })}
                options={VAT.map((v) => ({ value: String(v), label: `${v} %` }))}
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Eliminar línea ${i + 1}`}
                onClick={() => setLines((all) => all.filter((_, j) => j !== i))}
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
          ))}
        </div>
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Pago y notas">
          <FieldRow>
            <InputField
              label="Retención IRPF (%)"
              type="number"
              min={0}
              max={50}
              value={withholding}
              onChange={(e) => setWithholding(Number(e.target.value) || 0)}
              hint="P. ej. 15 % o 7 % para profesionales."
            />
          </FieldRow>
          <TextAreaField
            label="Forma de pago"
            rows={2}
            value={payment}
            onChange={(e) => setPayment(e.target.value)}
            placeholder="Transferencia a ES00 0000 0000 0000 0000 0000"
            className="[&_textarea]:min-h-16"
          />
          <TextAreaField
            label="Notas"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="[&_textarea]:min-h-16"
          />
        </Panel>
        <Panel title="Totales">
          <dl className="space-y-1.5 text-sm" data-testid="invoice-totals">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Base imponible</dt>
              <dd className="tabular-nums">{eur(totals.base)}</dd>
            </div>
            {totals.byRate.map((r) => (
              <div key={r.rate} className="flex justify-between">
                <dt className="text-muted-foreground">IVA {r.rate} %</dt>
                <dd className="tabular-nums">{eur(r.vat)}</dd>
              </div>
            ))}
            {withholding > 0 && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Retención IRPF {withholding} %</dt>
                <dd className="tabular-nums">−{eur(totals.withholding)}</dd>
              </div>
            )}
            <div className="border-border flex justify-between border-t pt-2 text-lg font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums" data-testid="invoice-total">
                {eur(totals.total)}
              </dd>
            </div>
          </dl>
          <Button className="w-full" onClick={() => void generate()}>
            <FileDown aria-hidden /> Descargar PDF
          </Button>
          <p className="text-muted-foreground text-xs">
            Genera un documento PDF en tu navegador. No es un sistema informático de facturación
            verificable (VERI*FACTU) ni sustituye al software de facturación si estás obligado a
            usarlo. Comprueba tus obligaciones fiscales con tu asesoría.
          </p>
        </Panel>
      </div>
    </div>
  )
}
