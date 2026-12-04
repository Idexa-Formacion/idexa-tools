import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField, Segmented } from '@/components/tool-kit/fields'
import { FieldRow, Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { eur, parseAmount } from '../_shared/money'
import { fromCostAndPrice, priceForMargin, priceForMarkup } from './margin'

const pct = (n: number) =>
  Number.isFinite(n) ? `${n.toLocaleString('es-ES', { maximumFractionDigits: 2 })} %` : '—'

export default function ProfitMarginCalculator({ onRun }: ToolComponentProps) {
  const [mode, setMode] = useState<'analyze' | 'margin' | 'markup'>('analyze')
  const [cost, setCost] = useState('40')
  const [price, setPrice] = useState('65')
  const [target, setTarget] = useState('35')
  const [vat, setVat] = useState('21')
  const [touched, setTouched] = useState(false)
  useRecordOnce(onRun, touched)
  const c = parseAmount(cost)
  const p =
    mode === 'analyze'
      ? parseAmount(price)
      : mode === 'margin'
        ? priceForMargin(c, parseAmount(target))
        : priceForMarkup(c, parseAmount(target))
  const r = fromCostAndPrice(c, p)
  const v = parseAmount(vat)
  const t = (fn: (s: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    fn(e.target.value)
    setTouched(true)
  }
  return (
    <ToolStack>
      <Panel>
        <Segmented
          label="Quiero"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'analyze', label: 'Analizar un precio' },
            { value: 'margin', label: 'Precio para un margen' },
            { value: 'markup', label: 'Precio para un recargo' },
          ]}
        />
        <FieldRow className="sm:grid-cols-3">
          <InputField
            label="Coste (sin IVA)"
            inputMode="decimal"
            value={cost}
            onChange={t(setCost)}
          />
          {mode === 'analyze' ? (
            <InputField
              label="Precio de venta (sin IVA)"
              inputMode="decimal"
              value={price}
              onChange={t(setPrice)}
            />
          ) : (
            <InputField
              label={mode === 'margin' ? 'Margen deseado (%)' : 'Recargo deseado (%)'}
              inputMode="decimal"
              value={target}
              onChange={t(setTarget)}
            />
          )}
          <InputField
            label="IVA aplicable (%)"
            inputMode="decimal"
            value={vat}
            onChange={t(setVat)}
          />
        </FieldRow>
      </Panel>
      <StatGrid
        stats={[
          { label: 'Precio de venta', value: eur(p), hint: 'sin IVA' },
          { label: 'Precio con IVA', value: eur(p * (1 + v / 100)) },
          { label: 'Beneficio por unidad', value: eur(r.profit) },
          { label: 'Margen sobre venta', value: pct(r.margin) },
          { label: 'Recargo sobre coste', value: pct(r.markup) },
        ]}
      />
      <p className="text-muted-foreground text-sm">
        El <strong className="text-foreground">margen</strong> se calcula sobre el precio de venta y
        el <strong className="text-foreground">recargo (markup)</strong> sobre el coste: un recargo
        del 50 % equivale a un margen del 33,3 %.
      </p>
    </ToolStack>
  )
}
