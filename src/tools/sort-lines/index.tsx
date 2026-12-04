import { Shuffle } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, SelectField, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { useInitialText } from '@/lib/textFile'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { shuffle } from '@/lib/random'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { sortLines, type SortMode } from '../_shared/lines'

const MODES: { value: SortMode; label: string }[] = [
  { value: 'alpha', label: 'Alfabético' },
  { value: 'natural', label: 'Natural (archivo2 antes que archivo10)' },
  { value: 'numeric', label: 'Numérico' },
  { value: 'length', label: 'Por longitud' },
  { value: 'reverse', label: 'Invertir orden actual' },
  { value: 'shuffle', label: 'Aleatorio' },
]

export default function SortLines({ initialFiles, onRun }: ToolComponentProps) {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<SortMode>('alpha')
  const [descending, setDescending] = useState(false)
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [removeEmpty, setRemoveEmpty] = useState(true)
  const [seed, setSeed] = useState(0)
  useInitialText(
    initialFiles,
    useCallback((t: string) => setText(t), []),
  )
  const output = useMemo(
    () => sortLines(text, { mode, descending, caseSensitive, removeEmpty }, shuffle),
    // seed fuerza un nuevo barajado al pulsar «Barajar de nuevo»
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [text, mode, descending, caseSensitive, removeEmpty, seed],
  )
  useRecordOnce(onRun, output.length > 0)
  const directional = mode !== 'reverse' && mode !== 'shuffle'
  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="Líneas"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          mono
          action={<LoadTextButton onText={setText} />}
        />
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <SelectField
            label="Ordenar"
            value={mode}
            onChange={(e) => setMode(e.target.value as SortMode)}
            options={MODES}
            className="w-72"
          />
          {directional && (
            <CheckboxField
              label="Descendente"
              checked={descending}
              onChange={setDescending}
              className="pb-2"
            />
          )}
          {directional && (
            <CheckboxField
              label="Distinguir mayúsculas"
              checked={caseSensitive}
              onChange={setCaseSensitive}
              className="pb-2"
            />
          )}
          <CheckboxField
            label="Quitar líneas vacías"
            checked={removeEmpty}
            onChange={setRemoveEmpty}
            className="pb-2"
          />
          {mode === 'shuffle' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSeed((s) => s + 1)}
              className="mb-0.5"
            >
              <Shuffle aria-hidden /> Barajar de nuevo
            </Button>
          )}
        </div>
      </Panel>
      <Panel>
        <OutputField label="Resultado" value={output} filename="lineas-ordenadas.txt" />
      </Panel>
    </ToolStack>
  )
}
