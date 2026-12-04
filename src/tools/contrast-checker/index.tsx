import { ArrowLeftRight, Check, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField } from '@/components/tool-kit/fields'
import { Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { cn } from '@/lib/utils'
import { parseColor, toHex, wcag } from '../_shared/color'

function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  const c = parseColor(value)
  return (
    <div className="flex items-end gap-2">
      <InputField
        label={`${label} (selector)`}
        srOnlyLabel
        type="color"
        value={c ? toHex(c) : '#000000'}
        onChange={(e) => onChange(e.target.value)}
        className="w-14"
      />
      <InputField
        label={label}
        mono
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1"
        error={c ? undefined : 'Color no válido'}
      />
    </div>
  )
}

function Check_({ ok, label, need }: { ok: boolean; label: string; need: string }) {
  return (
    <li
      className={cn(
        'flex items-center justify-between gap-3 rounded-md px-3 py-2 text-sm',
        ok ? 'bg-success-soft text-success' : 'bg-destructive-soft text-destructive',
      )}
    >
      <span className="font-medium">
        {label} <span className="font-normal opacity-80">(≥ {need})</span>
      </span>
      <span className="flex items-center gap-1 font-semibold">
        {ok ? <Check className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
        {ok ? 'Cumple' : 'No cumple'}
      </span>
    </li>
  )
}

export default function ContrastChecker({ onRun }: ToolComponentProps) {
  const [fg, setFg] = useState('#3f4e5b')
  const [bg, setBg] = useState('#ffffff')
  const [touched, setTouched] = useState(false)
  const f = parseColor(fg)
  const b = parseColor(bg)
  const result = useMemo(() => (f && b ? wcag(f, b) : null), [f, b])
  useRecordOnce(onRun, touched && result !== null)
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel>
        <ColorInput
          label="Color del texto"
          value={fg}
          onChange={(v) => {
            setFg(v)
            setTouched(true)
          }}
        />
        <ColorInput
          label="Color de fondo"
          value={bg}
          onChange={(v) => {
            setBg(v)
            setTouched(true)
          }}
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setFg(bg)
            setBg(fg)
          }}
        >
          <ArrowLeftRight aria-hidden /> Intercambiar
        </Button>
        {f && b && (
          <div
            className="border-border space-y-2 rounded-lg border p-5"
            style={{ background: toHex(b), color: toHex(f) }}
          >
            <p className="text-2xl font-semibold">Texto grande de ejemplo</p>
            <p className="text-base">
              Texto normal: así se leerá un párrafo con estos colores en tu interfaz.
            </p>
            <p className="text-sm">Texto pequeño, 14 px.</p>
          </div>
        )}
      </Panel>
      {result && (
        <Panel title="Resultado WCAG 2.2">
          <p
            className="text-center text-5xl font-semibold tracking-tight tabular-nums"
            data-testid="contrast-ratio"
          >
            {result.ratio.toFixed(2)}:1
          </p>
          <ul className="space-y-2">
            <Check_ ok={result.aaNormal} label="AA texto normal" need="4,5:1" />
            <Check_ ok={result.aaLarge} label="AA texto grande" need="3:1" />
            <Check_ ok={result.aaaNormal} label="AAA texto normal" need="7:1" />
            <Check_ ok={result.aaaLarge} label="AAA texto grande" need="4,5:1" />
            <Check_ ok={result.ui} label="Componentes de interfaz y gráficos" need="3:1" />
          </ul>
          <p className="text-muted-foreground text-xs">
            Texto grande: ≥ 24 px, o ≥ 18,66 px en negrita. Cálculo según la fórmula de luminancia
            relativa de WCAG 2.x.
          </p>
        </Panel>
      )}
    </div>
  )
}
