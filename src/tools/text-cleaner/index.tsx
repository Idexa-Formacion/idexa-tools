import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { useInitialText } from '@/lib/textFile'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { cleanText, type CleanOptions } from '../_shared/lines'

const OPTIONS: { key: keyof CleanOptions; label: string }[] = [
  { key: 'trimLines', label: 'Quitar espacios al inicio y final de cada línea' },
  { key: 'collapseSpaces', label: 'Unificar espacios y tabulaciones múltiples' },
  { key: 'collapseEmptyLines', label: 'Reducir líneas vacías consecutivas a una' },
  { key: 'removeEmptyLines', label: 'Eliminar todas las líneas vacías' },
  {
    key: 'removeInvisible',
    label: 'Eliminar caracteres invisibles (espacios de ancho cero, BOM, guiones blandos)',
  },
  { key: 'normalizeQuotes', label: 'Convertir comillas tipográficas en rectas' },
  { key: 'stripHtml', label: 'Quitar etiquetas HTML' },
  { key: 'removeLineBreaks', label: 'Unir todo en una sola línea' },
]

export default function TextCleaner({ initialFiles, onRun }: ToolComponentProps) {
  const [text, setText] = useState('')
  const [opts, setOpts] = useState<CleanOptions>({
    trimLines: true,
    collapseSpaces: true,
    collapseEmptyLines: true,
    removeEmptyLines: false,
    removeInvisible: true,
    normalizeQuotes: false,
    stripHtml: false,
    removeLineBreaks: false,
  })
  useInitialText(
    initialFiles,
    useCallback((t: string) => setText(t), []),
  )
  const output = useMemo(() => cleanText(text, opts), [text, opts])
  useRecordOnce(onRun, output.length > 0)
  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="Texto original"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          action={<LoadTextButton onText={setText} />}
        />
        <fieldset className="grid gap-2.5 sm:grid-cols-2">
          <legend className="text-foreground mb-2 text-[13px] font-medium">Operaciones</legend>
          {OPTIONS.map((o) => (
            <CheckboxField
              key={o.key}
              label={o.label}
              checked={opts[o.key]}
              onChange={(v) => setOpts((p) => ({ ...p, [o.key]: v }))}
            />
          ))}
        </fieldset>
      </Panel>
      <Panel>
        <OutputField label="Texto limpio" value={output} filename="texto-limpio.txt" mono={false} />
      </Panel>
    </ToolStack>
  )
}
