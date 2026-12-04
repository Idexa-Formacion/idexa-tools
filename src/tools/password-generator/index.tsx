import { RefreshCw } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { CheckboxField, InputField, RangeField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadText } from '@/lib/download'
import { StrengthMeter } from '../_shared/StrengthMeter'
import {
  activeSets,
  generatePassword,
  passwordEntropy,
  type PasswordOptions,
  type SetName,
} from './password'

const LABELS: Record<SetName, string> = {
  lower: 'Minúsculas (a-z)',
  upper: 'Mayúsculas (A-Z)',
  digits: 'Números (0-9)',
  symbols: 'Símbolos (!@#…)',
}

export default function PasswordGenerator({ onRun }: ToolComponentProps) {
  const [opts, setOpts] = useState<PasswordOptions>({
    length: 20,
    sets: { lower: true, upper: true, digits: true, symbols: true },
    excludeAmbiguous: false,
    requireEach: true,
  })
  const [count, setCount] = useState(1)
  const [nonce, setNonce] = useState(0)
  const valid = activeSets(opts).length > 0
  const passwords = useMemo(() => {
    void nonce // cambiar nonce fuerza una nueva generación
    return valid
      ? Array.from({ length: Math.min(50, Math.max(1, count)) }, () => generatePassword(opts))
      : []
  }, [opts, count, valid, nonce])
  const regenerate = () => {
    setNonce((n) => n + 1)
    onRun()
  }
  return (
    <ToolStack>
      <Panel>
        <div className="border-border bg-surface-2/50 flex items-center gap-2 rounded-lg border p-3">
          <code
            className="text-foreground min-w-0 flex-1 font-mono text-lg break-all"
            data-testid="password"
            aria-live="polite"
          >
            {passwords[0] ?? '—'}
          </code>
          <CopyButton
            getText={() => passwords[0] ?? ''}
            disabled={!passwords[0]}
            onClickCapture={onRun}
          />
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={regenerate}
            aria-label="Generar otra contraseña"
          >
            <RefreshCw aria-hidden />
          </Button>
        </div>
        <StrengthMeter bits={passwordEntropy(opts)} />
      </Panel>
      <Panel title="Opciones">
        <RangeField
          label="Longitud"
          value={opts.length}
          min={6}
          max={128}
          onChange={(length) => setOpts((o) => ({ ...o, length }))}
          format={(v) => `${v} caracteres`}
        />
        <fieldset className="grid gap-2.5 sm:grid-cols-2">
          <legend className="sr-only">Tipos de caracteres</legend>
          {(Object.keys(LABELS) as SetName[]).map((k) => (
            <CheckboxField
              key={k}
              label={LABELS[k]}
              checked={opts.sets[k]}
              onChange={(v) => setOpts((o) => ({ ...o, sets: { ...o.sets, [k]: v } }))}
            />
          ))}
          <CheckboxField
            label="Excluir caracteres ambiguos (O 0 o I l 1 |)"
            checked={opts.excludeAmbiguous}
            onChange={(v) => setOpts((o) => ({ ...o, excludeAmbiguous: v }))}
          />
          <CheckboxField
            label="Al menos uno de cada tipo"
            checked={opts.requireEach}
            onChange={(v) => setOpts((o) => ({ ...o, requireEach: v }))}
          />
        </fieldset>
        {!valid && (
          <p role="alert" className="text-destructive text-sm">
            Selecciona al menos un tipo de carácter.
          </p>
        )}
        <div className="flex flex-wrap items-end gap-3">
          <InputField
            label="Generar en lote (1-50)"
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-44"
          />
          <Button onClick={regenerate} disabled={!valid}>
            <RefreshCw aria-hidden /> Generar
          </Button>
          {passwords.length > 1 && (
            <Button
              variant="secondary"
              onClick={() => downloadText(passwords.join('\n'), 'contrasenas.txt')}
            >
              Descargar lista
            </Button>
          )}
        </div>
        {passwords.length > 1 && (
          <pre className="bg-surface-2/50 max-h-56 overflow-auto rounded-md p-3 font-mono text-[13px]">
            {passwords.join('\n')}
          </pre>
        )}
        <p className="text-muted-foreground text-xs">
          Generadas con <code>crypto.getRandomValues</code> en tu navegador. No se guardan ni se
          envían.
        </p>
      </Panel>
    </ToolStack>
  )
}
