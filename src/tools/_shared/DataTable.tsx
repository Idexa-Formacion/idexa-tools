import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { normalize } from '@/lib/utils'
import { parseNumber } from './csv'

const PAGE = 100

/** Tabla con ordenación por columna, filtro y paginación (pensada para miles de filas). */
export function DataTable({
  headers,
  rows,
  filter = '',
}: {
  headers: string[]
  rows: string[][]
  filter?: string
}) {
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 } | null>(null)
  const [page, setPage] = useState(0)
  const filtered = useMemo(() => {
    const q = normalize(filter)
    return q ? rows.filter((r) => r.some((c) => normalize(c).includes(q))) : rows
  }, [rows, filter])
  const sorted = useMemo(() => {
    if (!sort) return filtered
    const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' })
    return [...filtered].sort((a, b) => {
      const x = a[sort.col] ?? ''
      const y = b[sort.col] ?? ''
      const nx = parseNumber(x)
      const ny = parseNumber(y)
      const cmp = nx !== null && ny !== null ? nx - ny : collator.compare(x, y)
      return cmp * sort.dir
    })
  }, [filtered, sort])
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE))
  const current = Math.min(page, pages - 1)
  const visible = sorted.slice(current * PAGE, current * PAGE + PAGE)
  const toggle = (col: number) =>
    setSort((s) => (s?.col === col ? (s.dir === 1 ? { col, dir: -1 } : null) : { col, dir: 1 }))

  return (
    <div className="space-y-2">
      <div
        className="border-border max-h-[60vh] overflow-auto rounded-md border"
        tabIndex={0}
        role="region"
        aria-label="Tabla de datos"
      >
        <table className="w-full border-collapse text-left text-sm" data-testid="data-table">
          <thead className="bg-surface-2 sticky top-0 z-10 text-xs">
            <tr>
              <th
                scope="col"
                className="border-border text-muted-foreground w-12 border-b px-2 py-2 text-right font-medium"
              >
                #
              </th>
              {headers.map((h, i) => (
                <th
                  key={i}
                  scope="col"
                  aria-sort={
                    sort?.col === i ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'
                  }
                  className="border-border border-b px-0 py-0 font-medium whitespace-nowrap"
                >
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    className="text-foreground hover:bg-surface flex w-full cursor-pointer items-center gap-1 px-3 py-2 text-left"
                  >
                    {h}
                    {sort?.col === i &&
                      (sort.dir === 1 ? (
                        <ArrowUp className="size-3" aria-hidden />
                      ) : (
                        <ArrowDown className="size-3" aria-hidden />
                      ))}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((r, ri) => (
              <tr key={ri} className="border-border hover:bg-surface-2/50 border-b last:border-0">
                <td className="text-muted-foreground px-2 py-1.5 text-right text-xs tabular-nums">
                  {current * PAGE + ri + 1}
                </td>
                {headers.map((_, ci) => (
                  <td key={ci} className="max-w-xs truncate px-3 py-1.5" title={r[ci]}>
                    {r[ci]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-muted-foreground flex items-center justify-between gap-3 text-xs">
        <span aria-live="polite">
          {sorted.length.toLocaleString('es-ES')} filas{filter ? ` coinciden con «${filter}»` : ''}
        </span>
        {pages > 1 && (
          <span className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Página anterior"
              disabled={current === 0}
              onClick={() => setPage(current - 1)}
            >
              <ChevronLeft aria-hidden />
            </Button>
            Página {current + 1} de {pages}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Página siguiente"
              disabled={current >= pages - 1}
              onClick={() => setPage(current + 1)}
            >
              <ChevronRight aria-hidden />
            </Button>
          </span>
        )}
      </div>
    </div>
  )
}
