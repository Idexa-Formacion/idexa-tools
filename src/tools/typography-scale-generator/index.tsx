import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { InputField, RangeField, SelectField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { RATIOS, scaleCss, typeScale } from './scale'

export default function TypographyScaleGenerator({ onRun }: ToolComponentProps) {
  const [base, setBase] = useState(16)
  const [ratio, setRatio] = useState(1.25)
  const [sample, setSample] = useState('Formación que multiplica el talento')
  const [touched, setTouched] = useState(false)
  useRecordOnce(onRun, touched)
  const steps = useMemo(() => typeScale(base, ratio), [base, ratio])
  const css = scaleCss(steps)
  return (
    <ToolStack>
      <Panel>
        <div className="grid gap-4 sm:grid-cols-3">
          <RangeField
            label="Tamaño base"
            value={base}
            min={12}
            max={24}
            onChange={(v) => {
              setBase(v)
              setTouched(true)
            }}
            format={(v) => `${v}px`}
          />
          <SelectField
            label="Proporción"
            value={String(ratio)}
            onChange={(e) => {
              setRatio(Number(e.target.value))
              setTouched(true)
            }}
            options={RATIOS.map((r) => ({ value: String(r.value), label: r.label }))}
          />
          <InputField
            label="Texto de muestra"
            value={sample}
            onChange={(e) => setSample(e.target.value)}
          />
        </div>
      </Panel>
      <Panel title="Escala" actions={<CopyButton getText={() => css} label="Copiar CSS" />}>
        <ul className="divide-border divide-y">
          {[...steps].reverse().map((s) => (
            <li key={s.name} className="flex items-baseline gap-4 py-2">
              <span
                className="text-muted-foreground w-28 shrink-0 font-mono text-xs"
                data-testid={`scale-${s.name}`}
              >
                {s.name} · {s.px}px
              </span>
              <span
                className="text-foreground truncate leading-tight"
                style={{ fontSize: `${s.px}px` }}
              >
                {sample}
              </span>
            </li>
          ))}
        </ul>
        <pre className="bg-surface-2/50 overflow-auto rounded-md p-3 font-mono text-[13px]">
          {css}
        </pre>
      </Panel>
    </ToolStack>
  )
}
