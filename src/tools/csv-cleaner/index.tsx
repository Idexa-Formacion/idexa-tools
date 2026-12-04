import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, SelectField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { Button } from '@/components/ui/button'
import { downloadText } from '@/lib/download'
import { cleanTable, DELIMITERS, toCsv, type CleanOptions, type Delimiter } from '../_shared/csv'
import { useCsvSource } from '../_shared/CsvInput'
import { DataTable } from '../_shared/DataTable'

const OPTIONS: { key: keyof CleanOptions; label: string }[] = [
  { key: 'trim', label: 'Quitar espacios al inicio y final de cada celda' },
  { key: 'collapseSpaces', label: 'Unificar espacios múltiples' },
  { key: 'removeEmptyRows', label: 'Eliminar filas vacías' },
  { key: 'removeDuplicates', label: 'Eliminar filas duplicadas' },
  { key: 'removeEmptyColumns', label: 'Eliminar columnas vacías' },
]

export default function CsvCleaner({ initialFiles, onRun }: ToolComponentProps) {
  const { table, input, name } = useCsvSource(initialFiles)
  const [opts, setOpts] = useState<CleanOptions>({
    trim: true,
    collapseSpaces: true,
    removeEmptyRows: true,
    removeDuplicates: true,
    removeEmptyColumns: false,
  })
  const [outDelimiter, setOutDelimiter] = useState<Delimiter | 'auto'>('auto')
  const [bom, setBom] = useState(true)
  const result = useMemo(() => (table ? cleanTable(table, opts) : null), [table, opts])

  const download = () => {
    if (!result || !table) return
    const d = outDelimiter === 'auto' ? table.delimiter : outDelimiter
    downloadText(
      (bom ? '\uFEFF' : '') + toCsv(result.table.headers, result.table.rows, d),
      `${name}-limpio.csv`,
      'text/csv;charset=utf-8',
    )
    onRun()
  }

  return (
    <ToolStack>
      {input}
      {table && result && (
        <>
          <Panel title="Limpieza">
            <fieldset className="grid gap-2.5 sm:grid-cols-2">
              <legend className="sr-only">Operaciones</legend>
              {OPTIONS.map((o) => (
                <CheckboxField
                  key={o.key}
                  label={o.label}
                  checked={opts[o.key]}
                  onChange={(v) => setOpts((p) => ({ ...p, [o.key]: v }))}
                />
              ))}
            </fieldset>
            <StatGrid
              className="sm:grid-cols-4 lg:grid-cols-4"
              stats={[
                { label: 'Filas finales', value: result.table.rows.length.toLocaleString('es-ES') },
                { label: 'Filas eliminadas', value: result.removedRows.toLocaleString('es-ES') },
                { label: 'Columnas eliminadas', value: result.removedColumns },
                { label: 'Celdas corregidas', value: result.trimmedCells.toLocaleString('es-ES') },
              ]}
            />
            <div className="border-border flex flex-wrap items-end gap-x-6 gap-y-3 border-t pt-4">
              <SelectField
                label="Separador de salida"
                value={outDelimiter}
                onChange={(e) => setOutDelimiter(e.target.value as Delimiter | 'auto')}
                options={DELIMITERS.map((d) =>
                  d.value === 'auto' ? { ...d, label: 'El mismo que la entrada' } : d,
                )}
                className="w-56"
              />
              <CheckboxField
                label="UTF-8 con BOM (para que Excel muestre bien tildes y ñ)"
                checked={bom}
                onChange={setBom}
                className="pb-2"
              />
              <Button onClick={download} className="mb-0.5">
                <Download aria-hidden /> Descargar CSV limpio
              </Button>
            </div>
          </Panel>
          <Panel title="Vista previa del resultado">
            <DataTable headers={result.table.headers} rows={result.table.rows} />
          </Panel>
        </>
      )}
    </ToolStack>
  )
}
