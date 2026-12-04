import { CheckCircle2, XCircle } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { useInitialText } from '@/lib/textFile'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { checkJson } from '../_shared/json-check'
import { jsonSummary } from './summary'

export default function JsonValidator({ initialFiles, onRun }: ToolComponentProps) {
  const [src, setSrc] = useState('')
  useInitialText(
    initialFiles,
    useCallback((t: string) => setSrc(t), []),
  )
  const error = useMemo(() => (src.trim() ? checkJson(src) : null), [src])
  const summary = useMemo(
    () => (src.trim() && !error ? jsonSummary(JSON.parse(src)) : null),
    [src, error],
  )
  useRecordOnce(onRun, Boolean(src.trim()))
  const lines = src.split('\n')
  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="JSON a validar"
          mono
          rows={12}
          value={src}
          onChange={(e) => setSrc(e.target.value)}
          action={<LoadTextButton onText={setSrc} accept=".json,application/json,.txt" />}
        />
      </Panel>
      {src.trim() &&
        (error ? (
          <Panel>
            <p
              className="text-destructive flex items-center gap-2 font-medium"
              role="alert"
              data-testid="json-error"
            >
              <XCircle className="size-5" aria-hidden /> JSON no válido · línea {error.line},
              columna {error.column}: {error.message}
            </p>
            <pre className="bg-surface-2/60 overflow-auto rounded-md p-3 font-mono text-[13px]">
              {lines.slice(Math.max(0, error.line - 3), error.line).map((l, i, arr) => (
                <div key={i} className={i === arr.length - 1 ? 'bg-destructive-soft' : ''}>
                  <span className="text-muted-foreground mr-3 inline-block w-8 text-right select-none">
                    {Math.max(1, error.line - 2) + i}
                  </span>
                  {l || ' '}
                </div>
              ))}
              <div>
                <span className="mr-3 inline-block w-8" />
                {' '.repeat(Math.max(0, error.column - 1))}
                <span className="text-destructive">^</span>
              </div>
            </pre>
          </Panel>
        ) : (
          summary && (
            <Panel>
              <p
                className="text-success flex items-center gap-2 font-medium"
                data-testid="json-valid"
              >
                <CheckCircle2 className="size-5" aria-hidden /> JSON válido
              </p>
              <StatGrid
                stats={[
                  { label: 'Tipo raíz', value: summary.root },
                  { label: 'Profundidad', value: summary.depth },
                  { label: 'Objetos', value: summary.objects.toLocaleString('es-ES') },
                  { label: 'Listas', value: summary.arrays.toLocaleString('es-ES') },
                  { label: 'Claves', value: summary.keys.toLocaleString('es-ES') },
                  { label: 'Valores', value: summary.values.toLocaleString('es-ES') },
                ]}
              />
            </Panel>
          )
        ))}
    </ToolStack>
  )
}
