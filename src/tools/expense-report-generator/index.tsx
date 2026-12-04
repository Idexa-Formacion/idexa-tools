import { Download, FileDown, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField, SelectField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { FieldRow, Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob, downloadText } from '@/lib/download'
import { eur, round2 } from '../_shared/money'
import { COLORS, createDoc, footer, hr, table, text } from '../_shared/pdf-doc'
import {
  CATEGORIES,
  expensesFromCsv,
  expensesToCsv,
  totalsByCategory,
  type Expense,
} from './expenses'

const today = () => new Date().toISOString().slice(0, 10)

export default function ExpenseReportGenerator({ onRun }: ToolComponentProps) {
  const [person, setPerson] = useState('')
  const [department, setDepartment] = useState('')
  const [period, setPeriod] = useState('')
  const [items, setItems] = useState<Expense[]>([
    {
      date: today(),
      concept: 'Tren Sevilla–Málaga (ida y vuelta)',
      category: 'Desplazamiento',
      amount: 48.6,
    },
  ])
  const total = useMemo(() => round2(items.reduce((n, e) => n + e.amount, 0)), [items])
  const byCat = useMemo(() => totalsByCategory(items), [items])
  const set = (i: number, p: Partial<Expense>) =>
    setItems((all) => all.map((e, j) => (j === i ? { ...e, ...p } : e)))

  const pdf = async () => {
    if (items.length === 0) return toast.error('Añade al menos un gasto.')
    const c = await createDoc()
    c.doc.setTitle(`Informe de gastos ${period}`)
    text(c, 'INFORME DE GASTOS', { size: 20, bold: true, color: COLORS.accent })
    c.y -= 4
    for (const [k, v] of [
      ['Persona', person],
      ['Departamento', department],
      ['Periodo', period],
    ] as const)
      if (v) text(c, `${k}: ${v}`, { size: 10 })
    c.y -= 10
    table(
      c,
      [
        { label: 'Fecha', width: 14 },
        { label: 'Concepto', width: 46 },
        { label: 'Categoría', width: 22 },
        { label: 'Importe', width: 18, align: 'right' },
      ],
      items.map((e) => [
        e.date ? new Date(`${e.date}T12:00:00`).toLocaleDateString('es-ES') : '',
        e.concept,
        e.category,
        eur(e.amount),
      ]),
    )
    c.y -= 12
    text(c, 'RESUMEN POR CATEGORÍA', { size: 8, bold: true, color: COLORS.muted })
    for (const b of byCat) {
      text(c, b.category, { size: 10, advance: false })
      text(c, eur(b.total), { size: 10, align: 'right' })
    }
    hr(c, 8)
    text(c, 'TOTAL', { size: 12, bold: true, advance: false })
    text(c, eur(total), { size: 12, bold: true, align: 'right' })
    c.y -= 50
    c.page.drawLine({
      start: { x: c.margin, y: c.y },
      end: { x: c.margin + 180, y: c.y },
      thickness: 0.6,
      color: COLORS.muted,
    })
    c.page.drawLine({
      start: { x: c.margin + c.width - 180, y: c.y },
      end: { x: c.margin + c.width, y: c.y },
      thickness: 0.6,
      color: COLORS.muted,
    })
    c.y -= 6
    text(c, 'Firma del empleado', { size: 8, color: COLORS.muted, advance: false })
    text(c, 'Aprobado por', { size: 8, color: COLORS.muted, align: 'right' })
    footer(c, `Informe de gastos${person ? ` · ${person}` : ''}`)
    downloadBlob(
      new Blob([(await c.doc.save()) as BlobPart], { type: 'application/pdf' }),
      'informe-gastos.pdf',
    )
    onRun()
  }

  return (
    <div className="space-y-4">
      <Panel title="Datos del informe">
        <div className="grid gap-4 sm:grid-cols-3">
          <InputField label="Persona" value={person} onChange={(e) => setPerson(e.target.value)} />
          <InputField
            label="Departamento"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
          <InputField
            label="Periodo"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            placeholder="Noviembre 2026"
          />
        </div>
      </Panel>
      <Panel
        title={`Gastos (${items.length})`}
        actions={
          <>
            <LoadTextButton
              label="Importar CSV"
              accept=".csv,text/csv,.txt"
              onText={(t) => {
                try {
                  setItems(expensesFromCsv(t))
                  toast.success('Gastos importados')
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : 'CSV no válido')
                }
              }}
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setItems((a) => [
                  ...a,
                  { date: today(), concept: '', category: 'Otros', amount: 0 },
                ])
              }
            >
              <Plus aria-hidden /> Añadir gasto
            </Button>
          </>
        }
      >
        <div className="space-y-2">
          {items.map((e, i) => (
            <div
              key={i}
              className="border-border grid items-end gap-2 rounded-md border p-3 sm:grid-cols-[9rem_1fr_11rem_7rem_auto]"
              data-testid="expense-row"
            >
              <InputField
                label="Fecha"
                type="date"
                value={e.date}
                onChange={(ev) => set(i, { date: ev.target.value })}
              />
              <InputField
                label="Concepto"
                value={e.concept}
                onChange={(ev) => set(i, { concept: ev.target.value })}
              />
              <SelectField
                label="Categoría"
                value={e.category}
                onChange={(ev) => set(i, { category: ev.target.value })}
                options={[...new Set([...CATEGORIES, e.category])].map((c) => ({
                  value: c,
                  label: c,
                }))}
              />
              <InputField
                label="Importe (€)"
                inputMode="decimal"
                value={String(e.amount)}
                onChange={(ev) =>
                  set(i, { amount: Number(ev.target.value.replace(',', '.')) || 0 })
                }
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Eliminar gasto ${i + 1}`}
                onClick={() => setItems((a) => a.filter((_, j) => j !== i))}
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Resumen">
        <FieldRow>
          <dl className="space-y-1 text-sm">
            {byCat.map((b) => (
              <div key={b.category} className="flex justify-between">
                <dt className="text-muted-foreground">{b.category}</dt>
                <dd className="tabular-nums">{eur(b.total)}</dd>
              </div>
            ))}
            <div className="border-border flex justify-between border-t pt-2 text-lg font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums" data-testid="expense-total">
                {eur(total)}
              </dd>
            </div>
          </dl>
          <div className="flex flex-col gap-2">
            <Button onClick={() => void pdf()}>
              <FileDown aria-hidden /> Descargar PDF
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                downloadText(
                  '\uFEFF' + expensesToCsv(items),
                  'gastos.csv',
                  'text/csv;charset=utf-8',
                )
                onRun()
              }}
            >
              <Download aria-hidden /> Descargar CSV
            </Button>
          </div>
        </FieldRow>
      </Panel>
    </div>
  )
}
