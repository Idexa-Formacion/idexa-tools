import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { InputField, RangeField, Segmented } from '@/components/tool-kit/fields'
import { Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { gradientCss, type GradientType, type Stop } from './gradient'

export default function GradientGenerator({ onRun }: ToolComponentProps) {
  const [type, setType] = useState<GradientType>('linear')
  const [angle, setAngle] = useState(135)
  const [stops, setStops] = useState<Stop[]>([
    { color: '#9850a8', position: 0 },
    { color: '#f4b030', position: 100 },
  ])
  const [touched, setTouched] = useState(false)
  useRecordOnce(onRun, touched)
  const css = gradientCss(type, angle, stops)
  const update = (i: number, s: Partial<Stop>) => {
    setStops((all) => all.map((x, j) => (j === i ? { ...x, ...s } : x)))
    setTouched(true)
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel>
        <Segmented
          label="Tipo"
          value={type}
          onChange={(t) => {
            setType(t)
            setTouched(true)
          }}
          options={[
            { value: 'linear', label: 'Lineal' },
            { value: 'radial', label: 'Radial' },
            { value: 'conic', label: 'Cónico' },
          ]}
        />
        {type !== 'radial' && (
          <RangeField
            label="Ángulo"
            value={angle}
            min={0}
            max={360}
            onChange={(a) => {
              setAngle(a)
              setTouched(true)
            }}
            format={(v) => `${v}°`}
          />
        )}
        <div className="space-y-3">
          {stops.map((s, i) => (
            <div key={i} className="flex items-end gap-2">
              <InputField
                label={`Color ${i + 1}`}
                type="color"
                value={s.color}
                onChange={(e) => update(i, { color: e.target.value })}
                className="w-16"
              />
              <RangeField
                label="Posición"
                value={s.position}
                min={0}
                max={100}
                onChange={(position) => update(i, { position })}
                format={(v) => `${v}%`}
                className="flex-1"
              />
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Quitar color ${i + 1}`}
                disabled={stops.length <= 2}
                onClick={() => setStops((all) => all.filter((_, j) => j !== i))}
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
          ))}
          <Button
            variant="secondary"
            size="sm"
            disabled={stops.length >= 8}
            onClick={() => setStops((all) => [...all, { color: '#3f4e5b', position: 50 }])}
          >
            <Plus aria-hidden /> Añadir color
          </Button>
        </div>
      </Panel>
      <Panel
        title="Vista previa"
        actions={<CopyButton getText={() => `background: ${css};`} label="Copiar CSS" />}
      >
        <div
          className="border-border aspect-video rounded-lg border"
          style={{ background: css }}
          data-testid="gradient-preview"
        />
        <pre
          className="bg-surface-2/50 overflow-auto rounded-md p-3 font-mono text-[13px] whitespace-pre-wrap"
          data-testid="gradient-css"
        >
          background: {css};
        </pre>
      </Panel>
    </div>
  )
}
