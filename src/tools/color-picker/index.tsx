import { Pipette } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { InputField } from '@/components/tool-kit/fields'
import { Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { useRecordOnce } from '@/lib/useRecordOnce'
import {
  contrastRatio,
  formatHsl,
  formatOklch,
  formatRgb,
  mix,
  parseColor,
  readableTextOn,
  toHex,
} from '../_shared/color'

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> }

export default function ColorPicker({ onRun }: ToolComponentProps) {
  const [value, setValue] = useState('#9850a8')
  const color = useMemo(() => parseColor(value), [value])
  const [touched, setTouched] = useState(false)
  useRecordOnce(onRun, touched && color !== null)
  const set = (v: string) => {
    setValue(v)
    setTouched(true)
  }
  const EyeDropper = (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper
  const pick = async () => {
    if (!EyeDropper) return
    try {
      set((await new EyeDropper().open()).sRGBHex)
    } catch {
      /* cancelado */
    }
  }
  const formats = color
    ? ([
        ['HEX', toHex(color)],
        ['RGB', formatRgb(color)],
        ['HSL', formatHsl(color)],
        ['OKLCH', formatOklch(color)],
      ] as const)
    : []
  const white = { r: 255, g: 255, b: 255 }
  const black = { r: 0, g: 0, b: 0 }
  const shades = color
    ? [0.9, 0.75, 0.55, 0.35, 0.15, 0, -0.15, -0.3, -0.45, -0.6].map((t) =>
        toHex(t >= 0 ? mix(color, white, t) : mix(color, black, -t)),
      )
    : []
  return (
    <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
      <Panel>
        <div
          className="border-border flex aspect-[4/3] items-end rounded-lg border p-3 text-sm font-medium"
          style={{
            background: color ? toHex(color) : 'transparent',
            color: color ? readableTextOn(color) : undefined,
          }}
          data-testid="color-swatch"
        >
          {color ? toHex(color).toUpperCase() : 'Color no válido'}
        </div>
        <div className="flex items-end gap-2">
          <InputField
            label="Color"
            type="color"
            value={color ? toHex(color) : '#000000'}
            onChange={(e) => set(e.target.value)}
            className="w-20"
          />
          <InputField
            label="Valor (HEX, rgb() o hsl())"
            mono
            value={value}
            onChange={(e) => set(e.target.value)}
            className="flex-1"
            error={color ? undefined : 'Formato no reconocido'}
          />
        </div>
        {EyeDropper && (
          <Button variant="secondary" onClick={() => void pick()}>
            <Pipette aria-hidden /> Tomar color de la pantalla
          </Button>
        )}
      </Panel>
      {color && (
        <div className="space-y-4">
          <Panel title="Formatos" bodyClassName="p-0">
            <ul className="divide-border divide-y">
              {formats.map(([k, v]) => (
                <li key={k} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span className="text-muted-foreground w-14 text-xs font-semibold">{k}</span>
                  <code className="flex-1 font-mono text-sm" data-testid={`color-${k}`}>
                    {v}
                  </code>
                  <CopyButton
                    getText={() => v}
                    variant="ghost"
                    label=""
                    aria-label={`Copiar ${k}`}
                  />
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Tonos y sombras">
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {shades.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => set(s)}
                  className="group cursor-pointer space-y-1 text-left"
                  aria-label={`Usar ${s}`}
                >
                  <span
                    className="border-border block aspect-square rounded-md border transition-transform group-hover:scale-105"
                    style={{ background: s }}
                  />
                  <span className="text-muted-foreground block font-mono text-[10px]">{s}</span>
                </button>
              ))}
            </div>
            <p className="text-muted-foreground text-sm">
              Contraste con blanco:{' '}
              <strong className="text-foreground">
                {contrastRatio(color, white).toFixed(2)}:1
              </strong>{' '}
              · con negro:{' '}
              <strong className="text-foreground">
                {contrastRatio(color, black).toFixed(2)}:1
              </strong>
            </p>
          </Panel>
        </div>
      )}
    </div>
  )
}
