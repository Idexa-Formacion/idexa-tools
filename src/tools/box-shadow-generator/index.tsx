import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { CheckboxField, InputField, RangeField } from '@/components/tool-kit/fields'
import { Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { shadowCss, type Shadow } from './shadow'

const DEFAULT: Shadow = {
  x: 0,
  y: 12,
  blur: 32,
  spread: -8,
  color: '#3f4e5b',
  opacity: 0.25,
  inset: false,
}

export default function BoxShadowGenerator({ onRun }: ToolComponentProps) {
  const [layers, setLayers] = useState<Shadow[]>([
    { ...DEFAULT, y: 2, blur: 4, spread: 0, opacity: 0.08 },
    DEFAULT,
  ])
  const [active, setActive] = useState(1)
  const [bg, setBg] = useState('#f5f3f7')
  const [touched, setTouched] = useState(false)
  useRecordOnce(onRun, touched)
  const css = shadowCss(layers)
  const cur = layers[active] ?? layers[0] ?? DEFAULT
  const upd = (s: Partial<Shadow>) => {
    setLayers((all) => all.map((l, i) => (i === active ? { ...l, ...s } : l)))
    setTouched(true)
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Capas">
          {layers.map((_, i) => (
            <Button
              key={i}
              size="sm"
              variant={i === active ? 'soft' : 'ghost'}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              Capa {i + 1}
            </Button>
          ))}
          <Button
            size="sm"
            variant="ghost"
            disabled={layers.length >= 5}
            onClick={() => {
              setLayers((l) => [...l, DEFAULT])
              setActive(layers.length)
            }}
          >
            <Plus aria-hidden /> Capa
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={layers.length <= 1}
            aria-label="Eliminar capa activa"
            onClick={() => {
              setLayers((l) => l.filter((_, i) => i !== active))
              setActive(0)
            }}
          >
            <Trash2 aria-hidden />
          </Button>
        </div>
        <RangeField
          label="Desplazamiento X"
          value={cur.x}
          min={-100}
          max={100}
          onChange={(x) => upd({ x })}
          format={(v) => `${v}px`}
        />
        <RangeField
          label="Desplazamiento Y"
          value={cur.y}
          min={-100}
          max={100}
          onChange={(y) => upd({ y })}
          format={(v) => `${v}px`}
        />
        <RangeField
          label="Desenfoque"
          value={cur.blur}
          min={0}
          max={150}
          onChange={(blur) => upd({ blur })}
          format={(v) => `${v}px`}
        />
        <RangeField
          label="Extensión"
          value={cur.spread}
          min={-60}
          max={60}
          onChange={(spread) => upd({ spread })}
          format={(v) => `${v}px`}
        />
        <RangeField
          label="Opacidad"
          value={cur.opacity}
          min={0}
          max={1}
          step={0.01}
          onChange={(opacity) => upd({ opacity })}
          format={(v) => `${Math.round(v * 100)}%`}
        />
        <div className="flex items-end gap-4">
          <InputField
            label="Color de la sombra"
            type="color"
            value={cur.color}
            onChange={(e) => upd({ color: e.target.value })}
            className="w-24"
          />
          <InputField
            label="Fondo de la vista previa"
            type="color"
            value={bg}
            onChange={(e) => setBg(e.target.value)}
            className="w-24"
          />
          <CheckboxField
            label="Interior (inset)"
            checked={cur.inset}
            onChange={(inset) => upd({ inset })}
            className="pb-2"
          />
        </div>
      </Panel>
      <Panel
        title="Vista previa"
        actions={<CopyButton getText={() => `box-shadow: ${css};`} label="Copiar CSS" />}
      >
        <div
          className="flex aspect-video items-center justify-center rounded-lg"
          style={{ background: bg }}
        >
          <div
            className="size-36 rounded-xl bg-white"
            style={{ boxShadow: css }}
            data-testid="shadow-preview"
          />
        </div>
        <pre
          className="bg-surface-2/50 overflow-auto rounded-md p-3 font-mono text-[13px] whitespace-pre-wrap"
          data-testid="shadow-css"
        >
          box-shadow: {css};
        </pre>
      </Panel>
    </div>
  )
}
