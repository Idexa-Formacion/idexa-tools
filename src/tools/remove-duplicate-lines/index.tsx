import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { useInitialText } from '@/lib/textFile'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { removeDuplicateLines } from '../_shared/lines'

export default function RemoveDuplicateLines({ initialFiles, onRun }: ToolComponentProps) {
  const [text, setText] = useState('')
  const [caseSensitive, setCaseSensitive] = useState(true)
  const [trim, setTrim] = useState(true)
  const [removeEmpty, setRemoveEmpty] = useState(true)
  useInitialText(
    initialFiles,
    useCallback((t: string) => setText(t), []),
  )
  const result = useMemo(
    () => removeDuplicateLines(text, { caseSensitive, trim, removeEmpty }),
    [text, caseSensitive, trim, removeEmpty],
  )
  useRecordOnce(onRun, result.total > 0)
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
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <CheckboxField
            label="Distinguir mayúsculas"
            checked={caseSensitive}
            onChange={setCaseSensitive}
          />
          <CheckboxField
            label="Ignorar espacios en los extremos"
            checked={trim}
            onChange={setTrim}
          />
          <CheckboxField
            label="Quitar líneas vacías"
            checked={removeEmpty}
            onChange={setRemoveEmpty}
          />
        </div>
      </Panel>
      <Panel>
        <OutputField
          label="Líneas únicas"
          value={result.output}
          filename="lineas-unicas.txt"
          hint={
            result.total > 0
              ? `${result.total.toLocaleString('es-ES')} líneas · ${result.removed.toLocaleString('es-ES')} eliminadas`
              : undefined
          }
        />
      </Panel>
    </ToolStack>
  )
}
