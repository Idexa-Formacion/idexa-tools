import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { useInitialText } from '@/lib/textFile'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { analyzeText, formatDuration, readingSeconds, topWords } from '../_shared/textStats'

const n = (v: number) => v.toLocaleString('es-ES')

export default function WordCounter({ initialFiles, onRun }: ToolComponentProps) {
  const [text, setText] = useState('')
  useInitialText(
    initialFiles,
    useCallback((t: string) => setText(t), []),
  )
  const stats = useMemo(() => analyzeText(text), [text])
  const top = useMemo(() => topWords(text, 8), [text])
  useRecordOnce(onRun, stats.words > 0)

  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="Texto"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          placeholder="Escribe o pega tu texto…"
          action={<LoadTextButton onText={setText} />}
        />
        <StatGrid
          stats={[
            { label: 'Palabras', value: n(stats.words) },
            { label: 'Caracteres', value: n(stats.characters) },
            { label: 'Frases', value: n(stats.sentences) },
            { label: 'Párrafos', value: n(stats.paragraphs) },
            { label: 'Palabras únicas', value: n(stats.uniqueWords) },
            {
              label: 'Media por palabra',
              value: `${stats.averageWordLength.toLocaleString('es-ES')} car.`,
            },
            {
              label: 'Lectura',
              value: formatDuration(readingSeconds(stats.words, 230)),
              hint: '230 palabras/min',
            },
            {
              label: 'Locución',
              value: formatDuration(readingSeconds(stats.words, 150)),
              hint: '150 palabras/min',
            },
          ]}
        />
      </Panel>
      {top.length > 0 && (
        <Panel title="Palabras más frecuentes">
          <ol className="flex flex-wrap gap-2">
            {top.map((w) => (
              <li
                key={w.word}
                className="border-border bg-surface-2/60 rounded-full border px-3 py-1 text-sm"
              >
                {w.word} <span className="text-muted-foreground tabular-nums">× {w.count}</span>
              </li>
            ))}
          </ol>
        </Panel>
      )}
    </ToolStack>
  )
}
