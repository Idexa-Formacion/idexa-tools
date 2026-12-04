import { Search } from 'lucide-react'
import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { useCsvSource } from '../_shared/CsvInput'
import { DataTable } from '../_shared/DataTable'

export default function CsvViewer({ initialFiles, onRun }: ToolComponentProps) {
  const { table, input, name } = useCsvSource(initialFiles)
  const [filter, setFilter] = useState('')
  useRecordOnce(onRun, table !== null)
  return (
    <ToolStack>
      {input}
      {table && (
        <Panel
          title={name}
          actions={
            <div className="relative w-64">
              <Search
                className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4"
                aria-hidden
              />
              <InputField
                label="Filtrar filas"
                srOnlyLabel
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filtrar filas…"
                className="[&_input]:pl-9"
              />
            </div>
          }
        >
          <DataTable headers={table.headers} rows={table.rows} filter={filter} />
          <p className="text-muted-foreground text-xs">
            Pulsa el título de una columna para ordenar (números y fechas se ordenan correctamente).
          </p>
        </Panel>
      )}
    </ToolStack>
  )
}
