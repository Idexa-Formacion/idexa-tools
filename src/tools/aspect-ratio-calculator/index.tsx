import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { COMMON_RATIOS, nearestNamed, simplify } from './ratio'

export default function AspectRatioCalculator({ onRun }: ToolComponentProps) {
  const [w, setW] = useState('1920')
  const [h, setH] = useState('1080')
  const [newW, setNewW] = useState('1280')
  const [newH, setNewH] = useState('')
  const W = Number(w)
  const H = Number(h)
  const valid = W > 0 && H > 0
  const [rw, rh] = valid ? simplify(W, H) : [0, 0]
  useRecordOnce(onRun, valid && (w !== '1920' || h !== '1080' || newW !== '1280' || newH !== ''))
  const computedH = valid && Number(newW) > 0 && !newH ? Math.round((Number(newW) * H) / W) : null
  const computedW = valid && Number(newH) > 0 ? Math.round((Number(newH) * W) / H) : null
  return (
    <ToolStack>
      <Panel title="Dimensiones originales">
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Ancho"
            type="number"
            min={1}
            value={w}
            onChange={(e) => setW(e.target.value)}
          />
          <InputField
            label="Alto"
            type="number"
            min={1}
            value={h}
            onChange={(e) => setH(e.target.value)}
          />
        </div>
        {valid && (
          <StatGrid
            className="sm:grid-cols-3 lg:grid-cols-3"
            stats={[
              { label: 'Proporción', value: `${rw}:${rh}` },
              {
                label: 'Decimal',
                value: (W / H).toLocaleString('es-ES', { maximumFractionDigits: 4 }),
              },
              { label: 'Formato conocido', value: nearestNamed(W, H)?.split(' · ')[1] ?? '—' },
            ]}
          />
        )}
      </Panel>
      <Panel title="Calcular nuevas dimensiones">
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Nuevo ancho"
            type="number"
            min={1}
            value={newH ? (computedW ?? '') : newW}
            onChange={(e) => {
              setNewW(e.target.value)
              setNewH('')
            }}
            hint={computedW !== null ? 'Calculado a partir del alto' : undefined}
          />
          <InputField
            label="Nuevo alto"
            type="number"
            min={1}
            value={newH || (computedH ?? '')}
            onChange={(e) => setNewH(e.target.value)}
            hint={computedH !== null ? 'Calculado a partir del ancho' : undefined}
            data-testid="new-height"
          />
        </div>
      </Panel>
      <Panel title="Proporciones habituales" bodyClassName="p-0">
        <ul className="divide-border divide-y">
          {COMMON_RATIOS.map(([a, b, name]) => (
            <li key={name} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
              <span>
                <span className="font-mono font-medium">
                  {a}:{b}
                </span>{' '}
                <span className="text-muted-foreground">· {name}</span>
              </span>
              <button
                type="button"
                className="text-primary cursor-pointer text-[13px] font-medium hover:underline"
                onClick={() => {
                  setW(String(a * 120))
                  setH(String(Math.round(b * 120)))
                }}
              >
                Usar
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </ToolStack>
  )
}
