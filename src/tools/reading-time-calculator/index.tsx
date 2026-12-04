import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { RangeField, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { useInitialText } from '@/lib/textFile'
import { FieldRow, Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { countWords, formatDuration, readingSeconds } from '../_shared/textStats'

export default function ReadingTime({ initialFiles, onRun }: ToolComponentProps) {
  const [text, setText] = useState('')
  const [readWpm, setReadWpm] = useState(230)
  const [speakWpm, setSpeakWpm] = useState(150)
  useInitialText(
    initialFiles,
    useCallback((t: string) => setText(t), []),
  )
  const words = useMemo(() => countWords(text), [text])
  useRecordOnce(onRun, words > 0)

  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="Texto"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          placeholder="Pega el texto de tu artículo, guion o presentación…"
          action={<LoadTextButton onText={setText} />}
        />
        <FieldRow>
          <RangeField
            label="Velocidad de lectura"
            value={readWpm}
            min={100}
            max={450}
            step={10}
            onChange={setReadWpm}
            format={(v) => `${v} pal/min`}
            hint="Adulto medio en español: 200-250"
          />
          <RangeField
            label="Velocidad de locución"
            value={speakWpm}
            min={80}
            max={220}
            step={5}
            onChange={setSpeakWpm}
            format={(v) => `${v} pal/min`}
            hint="Locución o presentación: 130-160"
          />
        </FieldRow>
        <StatGrid
          className="sm:grid-cols-3 lg:grid-cols-3"
          stats={[
            { label: 'Palabras', value: words.toLocaleString('es-ES') },
            { label: 'Tiempo de lectura', value: formatDuration(readingSeconds(words, readWpm)) },
            { label: 'Tiempo de locución', value: formatDuration(readingSeconds(words, speakWpm)) },
          ]}
        />
      </Panel>
    </ToolStack>
  )
}
