import { ArrowLeftRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField, SelectField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { cn } from '@/lib/utils'
import { convert, formatNumber, QUANTITIES } from './units'

export default function UnitConverter({ onRun }: ToolComponentProps) {
  const [qId, setQId] = useState('length')
  const quantity =
    QUANTITIES.find((q) => q.id === qId) ?? (QUANTITIES[0] as (typeof QUANTITIES)[number])
  const [from, setFrom] = useState('m')
  const [to, setTo] = useState('ft')
  const [value, setValue] = useState('1')
  const num = Number(value.replace(',', '.'))
  const valid = value.trim() !== '' && Number.isFinite(num)
  const result = useMemo(
    () => (valid ? convert(quantity, num, from, to) : NaN),
    [quantity, num, from, to, valid],
  )
  useRecordOnce(onRun, valid && value !== '1')
  const changeQuantity = (id: string) => {
    const q = QUANTITIES.find((x) => x.id === id)
    if (!q) return
    setQId(id)
    setFrom(q.units[0]?.id ?? '')
    setTo(q.units[Math.min(1, q.units.length - 1)]?.id ?? '')
  }
  const options = quantity.units.map((u) => ({ value: u.id, label: u.label }))
  return (
    <ToolStack>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Magnitud">
        {QUANTITIES.map((q) => (
          <button
            key={q.id}
            type="button"
            aria-pressed={q.id === qId}
            onClick={() => changeQuantity(q.id)}
            className={cn(
              'h-8 cursor-pointer rounded-full border px-3 text-[13px] font-medium transition-colors',
              q.id === qId
                ? 'border-primary bg-primary-soft text-primary-soft-foreground'
                : 'border-border bg-surface text-muted-foreground hover:text-foreground',
            )}
          >
            {q.label}
          </button>
        ))}
      </div>
      <Panel>
        <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr]">
          <div className="space-y-3">
            <InputField
              label="Valor"
              inputMode="decimal"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              error={value && !valid ? 'Introduce un número' : undefined}
            />
            <SelectField
              label="De"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              options={options}
            />
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Intercambiar unidades"
            onClick={() => {
              setFrom(to)
              setTo(from)
            }}
            className="justify-self-center"
          >
            <ArrowLeftRight aria-hidden />
          </Button>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <p className="text-foreground text-[13px] font-medium">Resultado</p>
              <p
                className="border-border bg-surface-2/50 flex h-9 items-center rounded-md border px-3 font-mono text-sm"
                data-testid="unit-result"
                aria-live="polite"
              >
                {valid ? formatNumber(result) : '—'}
              </p>
            </div>
            <SelectField
              label="A"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              options={options}
            />
          </div>
        </div>
      </Panel>
      {valid && (
        <Panel
          title={`${formatNumber(num)} ${quantity.units.find((u) => u.id === from)?.label ?? ''} equivale a`}
          bodyClassName="p-0"
        >
          <ul className="divide-border grid divide-y sm:grid-cols-2 sm:divide-y-0">
            {quantity.units
              .filter((u) => u.id !== from)
              .map((u) => (
                <li
                  key={u.id}
                  className="border-border flex justify-between gap-3 px-4 py-2 text-sm sm:border-b"
                >
                  <span className="text-muted-foreground">{u.label}</span>
                  <span className="font-mono">
                    {formatNumber(convert(quantity, num, from, u.id))}
                  </span>
                </li>
              ))}
          </ul>
        </Panel>
      )}
    </ToolStack>
  )
}
