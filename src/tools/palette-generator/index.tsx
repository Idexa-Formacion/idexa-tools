import { Dices } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { InputField, SelectField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadText } from '@/lib/download'
import { randomInt } from '@/lib/random'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { hslToRgb, parseColor, readableTextOn, toHex } from '../_shared/color'
import { palette, toCssVariables, type Harmony } from './palette'

const HARMONIES: { value: Harmony; label: string }[] = [
  { value: 'analogous', label: 'Análoga' },
  { value: 'complementary', label: 'Complementaria' },
  { value: 'triadic', label: 'Triádica' },
  { value: 'split', label: 'Complementaria dividida' },
  { value: 'tetradic', label: 'Tetrádica' },
  { value: 'monochromatic', label: 'Monocromática' },
]

export default function PaletteGenerator({ onRun }: ToolComponentProps) {
  const [base, setBase] = useState('#9850a8')
  const [harmony, setHarmony] = useState<Harmony>('analogous')
  const [touched, setTouched] = useState(false)
  const color = parseColor(base)
  const colors = useMemo(() => (color ? palette(color, harmony) : []), [color, harmony])
  useRecordOnce(onRun, touched && colors.length > 0)
  const random = () => {
    setBase(toHex(hslToRgb({ h: randomInt(360), s: 45 + randomInt(40), l: 40 + randomInt(25) })))
    setTouched(true)
  }
  return (
    <ToolStack>
      <Panel>
        <div className="flex flex-wrap items-end gap-3">
          <InputField
            label="Color base (selector)"
            srOnlyLabel
            type="color"
            value={color ? toHex(color) : '#000000'}
            onChange={(e) => {
              setBase(e.target.value)
              setTouched(true)
            }}
            className="w-14"
          />
          <InputField
            label="Color base"
            mono
            value={base}
            onChange={(e) => {
              setBase(e.target.value)
              setTouched(true)
            }}
            className="w-40"
            error={color ? undefined : 'No válido'}
          />
          <SelectField
            label="Armonía"
            value={harmony}
            onChange={(e) => {
              setHarmony(e.target.value as Harmony)
              setTouched(true)
            }}
            options={HARMONIES}
            className="w-56"
          />
          <Button variant="secondary" onClick={random}>
            <Dices aria-hidden /> Aleatoria
          </Button>
        </div>
      </Panel>
      {colors.length > 0 && (
        <Panel
          title="Paleta"
          actions={
            <>
              <CopyButton
                getText={() => toCssVariables(colors)}
                label="Copiar CSS"
                variant="ghost"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  downloadText(JSON.stringify(colors, null, 2), 'paleta.json', 'application/json')
                }
              >
                JSON
              </Button>
            </>
          }
        >
          <div
            className="border-border grid h-48 grid-cols-5 overflow-hidden rounded-lg border"
            data-testid="palette"
          >
            {colors.map((c, i) => {
              const rgb = parseColor(c)
              return (
                <div
                  key={i}
                  className="flex items-end p-2"
                  style={{ background: c, color: rgb ? readableTextOn(rgb) : undefined }}
                >
                  <CopyButton
                    getText={() => c}
                    label={c.toUpperCase()}
                    variant="ghost"
                    className="h-7 px-1.5 font-mono text-xs text-inherit hover:bg-white/20"
                  />
                </div>
              )
            })}
          </div>
        </Panel>
      )}
    </ToolStack>
  )
}
