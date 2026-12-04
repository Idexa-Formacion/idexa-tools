import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, Segmented, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useInitialText } from '@/lib/textFile'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { checkJson, sortKeys } from '../_shared/json-check'

export default function JsonFormatter({ initialFiles, onRun }: ToolComponentProps) {
  const [src, setSrc] = useState('')
  const [indent, setIndent] = useState<'2' | '4' | 'tab' | 'min'>('2')
  const [sorted, setSorted] = useState(false)
  useInitialText(
    initialFiles,
    useCallback((t: string) => setSrc(t), []),
  )
  const result = useMemo(() => {
    if (!src.trim()) return { out: '', error: '' }
    const err = checkJson(src)
    if (err) return { out: '', error: `Línea ${err.line}, columna ${err.column}: ${err.message}` }
    const data = sorted ? sortKeys(JSON.parse(src)) : JSON.parse(src)
    const space = indent === 'min' ? 0 : indent === 'tab' ? '\t' : Number(indent)
    return { out: JSON.stringify(data, null, space), error: '' }
  }, [src, indent, sorted])
  useRecordOnce(onRun, Boolean(result.out))
  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="JSON"
          mono
          rows={10}
          value={src}
          onChange={(e) => setSrc(e.target.value)}
          error={result.error}
          action={<LoadTextButton onText={setSrc} accept=".json,application/json,.txt" />}
        />
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <Segmented
            label="Formato"
            value={indent}
            onChange={setIndent}
            options={[
              { value: '2', label: '2 espacios' },
              { value: '4', label: '4 espacios' },
              { value: 'tab', label: 'Tabulador' },
              { value: 'min', label: 'Minificado' },
            ]}
          />
          <CheckboxField
            label="Ordenar claves alfabéticamente"
            checked={sorted}
            onChange={setSorted}
            className="pb-2"
          />
        </div>
      </Panel>
      <Panel>
        <OutputField
          label="Resultado"
          value={result.out}
          filename="datos.json"
          mime="application/json"
          rows={14}
          hint={
            result.out
              ? `${src.length.toLocaleString('es-ES')} → ${result.out.length.toLocaleString('es-ES')} caracteres`
              : undefined
          }
        />
      </Panel>
    </ToolStack>
  )
}
