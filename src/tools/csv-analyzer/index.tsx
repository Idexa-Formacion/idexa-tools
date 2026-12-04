import { useMemo } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { Badge } from '@/components/ui/badge'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { analyzeTable } from '../_shared/csv'
import { useCsvSource } from '../_shared/CsvInput'

const fmt = (n: number | undefined) =>
  n === undefined ? '—' : n.toLocaleString('es-ES', { maximumFractionDigits: 2 })

export default function CsvAnalyzer({ initialFiles, onRun }: ToolComponentProps) {
  const { table, input, name } = useCsvSource(initialFiles)
  const stats = useMemo(() => (table ? analyzeTable(table) : []), [table])
  useRecordOnce(onRun, stats.length > 0)
  const emptyCells = stats.reduce((n, s) => n + s.empty, 0)
  return (
    <ToolStack>
      {input}
      {table && (
        <>
          <StatGrid
            stats={[
              { label: 'Filas', value: table.rows.length.toLocaleString('es-ES') },
              { label: 'Columnas', value: table.headers.length },
              { label: 'Celdas vacías', value: emptyCells.toLocaleString('es-ES') },
              {
                label: 'Columnas numéricas',
                value: stats.filter((s) => s.type === 'número').length,
              },
            ]}
          />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {stats.map((s) => (
              <Panel
                key={s.name}
                title={
                  <span className="flex items-center gap-2">
                    {s.name}
                    <Badge variant={s.type === 'número' ? 'primary' : 'neutral'}>{s.type}</Badge>
                  </span>
                }
              >
                <dl
                  className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm"
                  data-testid={`col-${s.name}`}
                >
                  <dt className="text-muted-foreground">Con valor</dt>
                  <dd className="text-right tabular-nums">{s.filled.toLocaleString('es-ES')}</dd>
                  <dt className="text-muted-foreground">Vacías</dt>
                  <dd className="text-right tabular-nums">{s.empty.toLocaleString('es-ES')}</dd>
                  <dt className="text-muted-foreground">Valores únicos</dt>
                  <dd className="text-right tabular-nums">{s.unique.toLocaleString('es-ES')}</dd>
                  {s.type === 'número' ? (
                    <>
                      <dt className="text-muted-foreground">Mínimo</dt>
                      <dd className="text-right tabular-nums">{fmt(s.min)}</dd>
                      <dt className="text-muted-foreground">Máximo</dt>
                      <dd className="text-right tabular-nums">{fmt(s.max)}</dd>
                      <dt className="text-muted-foreground">Media</dt>
                      <dd className="text-right tabular-nums">{fmt(s.mean)}</dd>
                      <dt className="text-muted-foreground">Mediana</dt>
                      <dd className="text-right tabular-nums">{fmt(s.median)}</dd>
                      <dt className="text-muted-foreground">Suma</dt>
                      <dd className="text-right tabular-nums">{fmt(s.sum)}</dd>
                    </>
                  ) : s.minLength !== undefined ? (
                    <>
                      <dt className="text-muted-foreground">Longitud</dt>
                      <dd className="text-right tabular-nums">
                        {s.minLength}–{s.maxLength}
                      </dd>
                    </>
                  ) : null}
                </dl>
                {s.top.length > 0 && s.type !== 'número' && (
                  <div className="border-border space-y-1 border-t pt-3">
                    <p className="text-muted-foreground text-xs font-medium">Más frecuentes</p>
                    {s.top.map((t) => (
                      <div key={t.value} className="flex justify-between gap-2 text-sm">
                        <span className="truncate">{t.value}</span>
                        <span className="text-muted-foreground tabular-nums">{t.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            ))}
          </div>
          <Panel>
            <OutputField
              label="Informe JSON"
              value={JSON.stringify(
                { archivo: name, filas: table.rows.length, columnas: stats },
                null,
                2,
              )}
              filename={`${name}-analisis.json`}
              mime="application/json"
              rows={6}
            />
          </Panel>
        </>
      )}
    </ToolStack>
  )
}
