import { RefreshCw } from 'lucide-react'
import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField, SelectField } from '@/components/tool-kit/fields'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { entropyBits } from '../_shared/entropy'
import { StrengthMeter } from '../_shared/StrengthMeter'
import { ALPHABETS, randomString, uniqueChars, type AlphabetId } from './random-string'

export default function RandomStringGenerator({ onRun }: ToolComponentProps) {
  const [alphabetId, setAlphabetId] = useState<AlphabetId>('alnum')
  const [custom, setCustom] = useState('')
  const [length, setLength] = useState(32)
  const [count, setCount] = useState(5)
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const alphabet = alphabetId === 'custom' ? custom : ALPHABETS[alphabetId].chars
  const pool = Array.from(uniqueChars(alphabet)).length
  const generate = () => {
    try {
      const len = Math.min(4096, Math.max(1, Math.floor(length)))
      const n = Math.min(500, Math.max(1, Math.floor(count)))
      setOutput(Array.from({ length: n }, () => randomString(alphabet, len)).join('\n'))
      setError('')
      onRun()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }
  return (
    <ToolStack>
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Alfabeto"
            value={alphabetId}
            onChange={(e) => setAlphabetId(e.target.value as AlphabetId)}
            options={Object.entries(ALPHABETS).map(([value, a]) => ({ value, label: a.label }))}
          />
          {alphabetId === 'custom' && (
            <InputField
              label="Caracteres permitidos"
              mono
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              error={error || undefined}
            />
          )}
          <InputField
            label="Longitud (1-4096)"
            type="number"
            min={1}
            max={4096}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
          />
          <InputField
            label="Cantidad (1-500)"
            type="number"
            min={1}
            max={500}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          />
        </div>
        {pool >= 2 && <StrengthMeter bits={entropyBits(pool, length)} />}
        <Button onClick={generate}>
          <RefreshCw aria-hidden /> Generar
        </Button>
      </Panel>
      <Panel>
        <OutputField
          label="Cadenas"
          value={output}
          filename="cadenas-aleatorias.txt"
          rows={Math.min(12, Math.max(4, count))}
        />
      </Panel>
    </ToolStack>
  )
}
