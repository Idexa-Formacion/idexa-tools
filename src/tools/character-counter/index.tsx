import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { useInitialText } from '@/lib/textFile'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { cn } from '@/lib/utils'
import { analyzeText } from '../_shared/textStats'

const n = (v: number) => v.toLocaleString('es-ES')

export default function CharacterCounter({ initialFiles, onRun }: ToolComponentProps) {
  const [text, setText] = useState('')
  const [limit, setLimit] = useState('')
  useInitialText(
    initialFiles,
    useCallback((t: string) => setText(t), []),
  )
  const s = useMemo(() => analyzeText(text), [text])
  useRecordOnce(onRun, s.characters > 0)
  const max = Number(limit)
  const hasLimit = Number.isFinite(max) && max > 0
  const remaining = hasLimit ? max - s.characters : 0

  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="Texto"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          placeholder="Escribe o pega tu texto…"
          action={<LoadTextButton onText={setText} />}
        />
        <div className="flex flex-wrap items-end gap-4">
          <InputField
            label="Límite de caracteres (opcional)"
            type="number"
            min={1}
            inputMode="numeric"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className="w-56"
          />
          {hasLimit && (
            <p
              className={cn(
                'pb-2 text-sm font-medium',
                remaining < 0 ? 'text-destructive' : 'text-success',
              )}
              aria-live="polite"
            >
              {remaining < 0 ? `Te pasas por ${n(-remaining)}` : `Quedan ${n(remaining)}`}
            </p>
          )}
        </div>
        <StatGrid
          stats={[
            { label: 'Caracteres', value: n(s.characters), hint: 'como los percibe una persona' },
            { label: 'Sin espacios', value: n(s.charactersNoSpaces) },
            { label: 'Bytes UTF-8', value: n(s.utf8Bytes) },
            { label: 'Unidades UTF-16', value: n(s.codeUnits), hint: 'lo que cuenta JavaScript' },
            { label: 'Palabras', value: n(s.words) },
            { label: 'Líneas', value: n(s.lines) },
          ]}
        />
      </Panel>
    </ToolStack>
  )
}
