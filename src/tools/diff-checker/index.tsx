import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { CheckboxField, Segmented, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { useInitialText } from '@/lib/textFile'
import { FieldRow, Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Badge } from '@/components/ui/badge'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { cn } from '@/lib/utils'
import { computeDiff, toUnified, type DiffMode } from './diff'

export default function DiffChecker({ initialFiles, onRun }: ToolComponentProps) {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [mode, setMode] = useState<DiffMode>('lines')
  const [ignoreCase, setIgnoreCase] = useState(false)
  const [ignoreWs, setIgnoreWs] = useState(false)
  useInitialText(
    initialFiles,
    useCallback((t: string) => setA(t), []),
  )
  const result = useMemo(
    () => computeDiff(a, b, mode, ignoreCase, ignoreWs),
    [a, b, mode, ignoreCase, ignoreWs],
  )
  const ready = a.length > 0 && b.length > 0
  useRecordOnce(onRun, ready)
  const unit = mode === 'lines' ? 'líneas' : 'caracteres'

  return (
    <ToolStack>
      <Panel>
        <FieldRow>
          <TextAreaField
            label="Texto original"
            mono
            value={a}
            onChange={(e) => setA(e.target.value)}
            rows={10}
            action={<LoadTextButton onText={setA} label="Abrir" />}
          />
          <TextAreaField
            label="Texto modificado"
            mono
            value={b}
            onChange={(e) => setB(e.target.value)}
            rows={10}
            action={<LoadTextButton onText={setB} label="Abrir" />}
          />
        </FieldRow>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <Segmented
            label="Comparar por"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'lines', label: 'Líneas' },
              { value: 'words', label: 'Palabras' },
              { value: 'chars', label: 'Caracteres' },
            ]}
          />
          <CheckboxField
            label="Ignorar mayúsculas"
            checked={ignoreCase}
            onChange={setIgnoreCase}
            className="pb-2"
          />
          {mode !== 'chars' && (
            <CheckboxField
              label="Ignorar espacios"
              checked={ignoreWs}
              onChange={setIgnoreWs}
              className="pb-2"
            />
          )}
        </div>
      </Panel>
      {ready && (
        <Panel
          title="Diferencias"
          actions={
            <>
              {result.identical ? (
                <Badge variant="success" data-testid="diff-summary">
                  Textos idénticos
                </Badge>
              ) : (
                <span className="flex gap-1.5" data-testid="diff-summary">
                  <Badge variant="success">
                    +{result.added} {unit}
                  </Badge>
                  <Badge className="bg-destructive-soft text-destructive">
                    −{result.removed} {unit}
                  </Badge>
                </span>
              )}
              <CopyButton
                getText={() => toUnified(result.changes)}
                label="Copiar diff"
                variant="ghost"
              />
            </>
          }
        >
          <pre
            className="border-border max-h-[32rem] overflow-auto rounded-md border font-mono text-[13px] leading-relaxed whitespace-pre-wrap"
            data-testid="diff-output"
          >
            {mode === 'lines' ? (
              result.changes.flatMap((c, i) =>
                c.value
                  .replace(/\n$/, '')
                  .split('\n')
                  .map((line, j) => (
                    <div
                      key={`${i}-${j}`}
                      className={cn(
                        'px-3',
                        c.added && 'bg-success-soft text-success',
                        c.removed && 'bg-destructive-soft text-destructive',
                      )}
                    >
                      <span aria-hidden className="mr-2 inline-block w-3 opacity-70 select-none">
                        {c.added ? '+' : c.removed ? '−' : ' '}
                      </span>
                      <span className="sr-only">
                        {c.added ? 'Añadido: ' : c.removed ? 'Eliminado: ' : ''}
                      </span>
                      {line || ' '}
                    </div>
                  )),
              )
            ) : (
              <div className="p-3">
                {result.changes.map((c, i) => (
                  <span
                    key={i}
                    className={cn(
                      c.added && 'bg-success-soft text-success rounded-sm',
                      c.removed && 'bg-destructive-soft text-destructive rounded-sm line-through',
                    )}
                  >
                    {c.value}
                  </span>
                ))}
              </div>
            )}
          </pre>
        </Panel>
      )}
    </ToolStack>
  )
}
