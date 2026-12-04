import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { CheckboxField, RangeField, Segmented } from '@/components/tool-kit/fields'
import { Panel } from '@/components/tool-kit/Panel'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { radiusCss, type Corners } from './radius'

const LABELS: Record<keyof Corners, string> = {
  tl: 'Superior izquierda',
  tr: 'Superior derecha',
  br: 'Inferior derecha',
  bl: 'Inferior izquierda',
}

export default function BorderRadiusGenerator({ onRun }: ToolComponentProps) {
  const [linked, setLinked] = useState(false)
  const [unit, setUnit] = useState<'px' | '%'>('px')
  const [c, setC] = useState<Corners>({ tl: 24, tr: 24, br: 24, bl: 4 })
  const [touched, setTouched] = useState(false)
  useRecordOnce(onRun, touched)
  const css = radiusCss(c, unit)
  const max = unit === 'px' ? 200 : 50
  const set = (k: keyof Corners, v: number) => {
    setC((cur) => (linked ? { tl: v, tr: v, br: v, bl: v } : { ...cur, [k]: v }))
    setTouched(true)
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel>
        <div className="flex flex-wrap items-end gap-6">
          <Segmented
            label="Unidad"
            value={unit}
            onChange={(u) => {
              setUnit(u)
              setC((cur) => ({
                tl: Math.min(cur.tl, u === '%' ? 50 : 200),
                tr: Math.min(cur.tr, u === '%' ? 50 : 200),
                br: Math.min(cur.br, u === '%' ? 50 : 200),
                bl: Math.min(cur.bl, u === '%' ? 50 : 200),
              }))
            }}
            options={[
              { value: 'px', label: 'px' },
              { value: '%', label: '%' },
            ]}
          />
          <CheckboxField
            label="Todas las esquinas iguales"
            checked={linked}
            onChange={setLinked}
            className="pb-2"
          />
        </div>
        {(Object.keys(LABELS) as (keyof Corners)[]).map((k) => (
          <RangeField
            key={k}
            label={LABELS[k]}
            value={c[k]}
            min={0}
            max={max}
            onChange={(v) => set(k, v)}
            format={(v) => `${v}${unit}`}
          />
        ))}
      </Panel>
      <Panel
        title="Vista previa"
        actions={<CopyButton getText={() => `border-radius: ${css};`} label="Copiar CSS" />}
      >
        <div className="bg-surface-2/50 flex aspect-video items-center justify-center rounded-lg">
          <div
            className="h-36 w-56 bg-gradient-to-br from-[#9850a8] to-[#d0acd6]"
            style={{ borderRadius: css }}
            data-testid="radius-preview"
          />
        </div>
        <pre
          className="bg-surface-2/50 rounded-md p-3 font-mono text-[13px]"
          data-testid="radius-css"
        >
          border-radius: {css};
        </pre>
      </Panel>
    </div>
  )
}
