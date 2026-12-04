import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, Segmented } from '@/components/tool-kit/fields'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { tableToObjects } from '../_shared/csv'
import { useCsvSource } from '../_shared/CsvInput'

export default function CsvToJson({ initialFiles, onRun }: ToolComponentProps) {
  const { table, input, name } = useCsvSource(initialFiles)
  const [typed, setTyped] = useState(true)
  const [shape, setShape] = useState<'objects' | 'arrays'>('objects')
  const [pretty, setPretty] = useState(true)
  const json = useMemo(() => {
    if (!table) return ''
    const data = shape === 'objects' ? tableToObjects(table, typed) : [table.headers, ...table.rows]
    return JSON.stringify(data, null, pretty ? 2 : 0)
  }, [table, typed, shape, pretty])
  useRecordOnce(onRun, Boolean(json))
  return (
    <ToolStack>
      {input}
      {table && (
        <Panel>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <Segmented
              label="Estructura"
              value={shape}
              onChange={setShape}
              options={[
                { value: 'objects', label: 'Lista de objetos' },
                { value: 'arrays', label: 'Lista de filas' },
              ]}
            />
            {shape === 'objects' && (
              <CheckboxField
                label="Detectar números y booleanos"
                checked={typed}
                onChange={setTyped}
                className="pb-2"
              />
            )}
            <CheckboxField
              label="Con sangría"
              checked={pretty}
              onChange={setPretty}
              className="pb-2"
            />
          </div>
          <OutputField
            label="JSON"
            value={json}
            filename={`${name}.json`}
            mime="application/json"
            rows={14}
          />
        </Panel>
      )}
    </ToolStack>
  )
}
