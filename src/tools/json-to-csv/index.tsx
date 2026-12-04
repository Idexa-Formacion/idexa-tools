import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, SelectField, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useInitialText } from '@/lib/textFile'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { DELIMITERS, jsonToTable, toCsv, type Delimiter } from '../_shared/csv'
import { DataTable } from '../_shared/DataTable'
import { checkJson } from '../_shared/json-check'

export default function JsonToCsv({ initialFiles, onRun }: ToolComponentProps) {
  const [src, setSrc] = useState('')
  const [delimiter, setDelimiter] = useState<Delimiter>(';')
  const [bom, setBom] = useState(true)
  useInitialText(
    initialFiles,
    useCallback((t: string) => setSrc(t), []),
  )
  const result = useMemo(() => {
    if (!src.trim()) return null
    const err = checkJson(src)
    if (err) return { error: `Línea ${err.line}, columna ${err.column}: ${err.message}` }
    const t = jsonToTable(JSON.parse(src))
    return { ...t, csv: toCsv(t.headers, t.rows, delimiter) }
  }, [src, delimiter])
  useRecordOnce(onRun, Boolean(result && 'csv' in result))
  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="JSON (lista de objetos)"
          mono
          rows={10}
          value={src}
          onChange={(e) => setSrc(e.target.value)}
          error={result && 'error' in result ? result.error : undefined}
          placeholder={'[{"nombre":"Ana","curso":"Excel","horas":60}]'}
          action={<LoadTextButton onText={setSrc} accept=".json,application/json,.txt" />}
        />
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <SelectField
            label="Separador"
            value={delimiter}
            onChange={(e) => setDelimiter(e.target.value as Delimiter)}
            options={DELIMITERS.filter((d) => d.value !== 'auto')}
            className="w-48"
          />
          <CheckboxField
            label="UTF-8 con BOM (Excel)"
            checked={bom}
            onChange={setBom}
            className="pb-2"
          />
        </div>
        <p className="text-muted-foreground text-xs">
          Los objetos anidados se aplanan con puntos (cliente.nombre) y las listas de valores se
          unen con «, ».
        </p>
      </Panel>
      {result && 'csv' in result && (
        <>
          <Panel>
            <OutputField
              label="CSV"
              value={(bom ? '\uFEFF' : '') + result.csv}
              filename="datos.csv"
              mime="text/csv;charset=utf-8"
              rows={8}
            />
          </Panel>
          <Panel title="Vista previa">
            <DataTable headers={result.headers} rows={result.rows} />
          </Panel>
        </>
      )}
    </ToolStack>
  )
}
