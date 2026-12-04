import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { cn } from '@/lib/utils'
import { eur, parseAmount } from '../_shared/money'
import { breakEven, profitAt } from './breakeven'

export default function BreakEvenCalculator({ onRun }: ToolComponentProps) {
  const [fixed, setFixed] = useState('6000')
  const [price, setPrice] = useState('180')
  const [variable, setVariable] = useState('60')
  const [touched, setTouched] = useState(false)
  useRecordOnce(onRun, touched)
  const F = parseAmount(fixed)
  const P = parseAmount(price)
  const V = parseAmount(variable)
  const r = breakEven(F, P, V)
  const ok = Number.isFinite(r.units)
  const be = Math.ceil(r.units)
  const scenarios = ok
    ? [0.5, 0.75, 1, 1.25, 1.5, 2].map((f) => Math.max(0, Math.round(be * f)))
    : []
  const t = (fn: (s: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    fn(e.target.value)
    setTouched(true)
  }
  return (
    <ToolStack>
      <Panel>
        <div className="grid gap-4 sm:grid-cols-3">
          <InputField
            label="Costes fijos del periodo (€)"
            inputMode="decimal"
            value={fixed}
            onChange={t(setFixed)}
            hint="Alquiler, salarios, licencias…"
          />
          <InputField
            label="Precio por unidad (€)"
            inputMode="decimal"
            value={price}
            onChange={t(setPrice)}
          />
          <InputField
            label="Coste variable por unidad (€)"
            inputMode="decimal"
            value={variable}
            onChange={t(setVariable)}
            hint="Materiales, comisiones…"
          />
        </div>
      </Panel>
      {ok ? (
        <>
          <StatGrid
            stats={[
              {
                label: 'Unidades para cubrir costes',
                value: be.toLocaleString('es-ES'),
                hint: `exacto: ${r.units.toLocaleString('es-ES', { maximumFractionDigits: 2 })}`,
              },
              { label: 'Facturación mínima', value: eur(r.revenue) },
              { label: 'Margen de contribución', value: eur(r.contribution), hint: 'por unidad' },
              {
                label: 'Ratio de contribución',
                value: `${(r.contributionRatio * 100).toLocaleString('es-ES', { maximumFractionDigits: 1 })} %`,
              },
            ]}
          />
          <Panel title="Escenarios" bodyClassName="p-0">
            <table className="w-full text-sm">
              <thead className="text-muted-foreground text-xs">
                <tr>
                  <th scope="col" className="px-4 py-2 text-left font-medium">
                    Unidades
                  </th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">
                    Ingresos
                  </th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">
                    Resultado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {scenarios.map((u) => {
                  const profit = profitAt(u, F, P, V)
                  return (
                    <tr key={u} className={cn(u === be && 'bg-primary-soft/50')}>
                      <td className="px-4 py-2 tabular-nums">
                        {u.toLocaleString('es-ES')}
                        {u === be && ' · equilibrio'}
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums">{eur(u * P)}</td>
                      <td
                        className={cn(
                          'px-4 py-2 text-right font-medium tabular-nums',
                          profit < 0 ? 'text-destructive' : 'text-success',
                        )}
                      >
                        {eur(profit)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Panel>
        </>
      ) : (
        <p role="alert" className="bg-destructive-soft text-destructive rounded-md p-3 text-sm">
          El precio debe ser mayor que el coste variable: con estos datos cada unidad vendida
          aumenta las pérdidas.
        </p>
      )}
    </ToolStack>
  )
}
