import { wordlist as english } from '@scure/bip39/wordlists/english.js'
import { wordlist as spanish } from '@scure/bip39/wordlists/spanish.js'
import { RefreshCw } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { CheckboxField, RangeField, Segmented, SelectField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { StrengthMeter } from '../_shared/StrengthMeter'
import { generatePassphrase, passphraseEntropy, type PassphraseOptions } from './passphrase'

const LISTS = { es: spanish, en: english }

export default function PassphraseGenerator({ onRun }: ToolComponentProps) {
  const [lang, setLang] = useState<'es' | 'en'>('es')
  const [opts, setOpts] = useState<PassphraseOptions>({
    words: 6,
    separator: '-',
    capitalize: false,
    stripAccents: true,
    addNumber: false,
  })
  const [nonce, setNonce] = useState(0)
  const list = LISTS[lang]
  const phrase = useMemo(() => {
    void nonce
    return generatePassphrase(list, opts)
  }, [list, opts, nonce])
  const generate = () => setNonce((n) => n + 1)
  return (
    <ToolStack>
      <Panel>
        <div className="border-border bg-surface-2/50 flex items-center gap-2 rounded-lg border p-3">
          <code
            className="text-foreground min-w-0 flex-1 font-mono text-lg break-all"
            data-testid="passphrase"
          >
            {phrase}
          </code>
          <CopyButton getText={() => phrase} onClickCapture={onRun} />
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Generar otra frase"
            onClick={() => {
              generate()
              onRun()
            }}
          >
            <RefreshCw aria-hidden />
          </Button>
        </div>
        <StrengthMeter bits={passphraseEntropy(list.length, opts)} />
      </Panel>
      <Panel title="Opciones">
        <Segmented
          label="Idioma de las palabras"
          value={lang}
          onChange={setLang}
          options={[
            { value: 'es', label: 'Español' },
            { value: 'en', label: 'Inglés' },
          ]}
        />
        <RangeField
          label="Número de palabras"
          value={opts.words}
          min={3}
          max={12}
          onChange={(words) => setOpts((o) => ({ ...o, words }))}
          format={(v) => `${v} palabras`}
          hint="6 palabras ≈ 66 bits; 8 palabras ≈ 88 bits."
        />
        <SelectField
          label="Separador"
          value={opts.separator}
          onChange={(e) => setOpts((o) => ({ ...o, separator: e.target.value }))}
          className="w-48"
          options={[
            { value: '-', label: 'Guion (-)' },
            { value: ' ', label: 'Espacio' },
            { value: '.', label: 'Punto (.)' },
            { value: '_', label: 'Guion bajo (_)' },
            { value: '', label: 'Ninguno' },
          ]}
        />
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <CheckboxField
            label="Primera letra en mayúscula"
            checked={opts.capitalize}
            onChange={(v) => setOpts((o) => ({ ...o, capitalize: v }))}
          />
          <CheckboxField
            label="Sin tildes"
            checked={opts.stripAccents}
            onChange={(v) => setOpts((o) => ({ ...o, stripAccents: v }))}
          />
          <CheckboxField
            label="Añadir un número"
            checked={opts.addNumber}
            onChange={(v) => setOpts((o) => ({ ...o, addNumber: v }))}
          />
        </div>
        <p className="text-muted-foreground text-xs">
          Lista de palabras BIP39 ({list.length.toLocaleString('es-ES')} palabras, distinguibles por
          sus 4 primeras letras) a través de @scure/bip39. Selección con{' '}
          <code>crypto.getRandomValues</code>.
        </p>
      </Panel>
    </ToolStack>
  )
}
