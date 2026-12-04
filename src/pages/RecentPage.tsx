import { Clock, Info, Trash2, X } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { getToolById } from '@/catalog/registry'
import { PageHeader } from '@/components/layout/PageHeader'
import { ToolIcon } from '@/components/tools/ToolIcon'
import { Button, buttonVariants } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { PageLoader } from '@/components/ui/spinner'
import { useHistory } from '@/features/history/store'
import { useSettings } from '@/features/settings/store'
import { formatRelativeTime, pluralize } from '@/lib/format'
import { useDocumentMeta } from '@/lib/useDocumentMeta'

export default function RecentPage() {
  useDocumentMeta({ title: 'Recientes', path: '/recent', noindex: true })
  const entries = useHistory((s) => s.entries)
  const hydrated = useHistory((s) => s.hydrated)
  const remove = useHistory((s) => s.remove)
  const clear = useHistory((s) => s.clear)
  const historyEnabled = useSettings((s) => s.historyEnabled)
  const rows = entries.map((e) => ({ ...e, tool: getToolById(e.toolId) })).filter((r) => r.tool)

  const onClear = () => {
    const previous = useHistory.getState().entries
    clear()
    toast('Historial borrado', {
      action: { label: 'Deshacer', onClick: () => useHistory.setState({ entries: previous }) },
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recientes"
        description="Herramientas que has utilizado en este navegador."
        actions={
          rows.length > 0 ? (
            <Button variant="destructive" size="sm" onClick={onClear}>
              <Trash2 aria-hidden />
              Borrar historial
            </Button>
          ) : undefined
        }
      />

      <div className="border-border bg-surface-2/60 text-muted-foreground flex gap-3 rounded-lg border p-4 text-sm">
        <Info className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
        <p>
          Solo se guarda <strong className="text-foreground font-medium">qué herramienta</strong>{' '}
          usaste, <strong className="text-foreground font-medium">cuándo</strong> y cuántas veces.
          Nunca el contenido ni el nombre de tus archivos. Los datos están en el almacenamiento
          local de tu navegador (IndexedDB).
          {!historyEnabled && (
            <>
              {' '}
              El historial está desactivado en{' '}
              <Link to="/settings" className="text-primary hover:underline">
                Ajustes
              </Link>
              .
            </>
          )}
        </p>
      </div>

      {!hydrated ? (
        <PageLoader />
      ) : rows.length > 0 ? (
        <ul className="divide-border border-border bg-surface divide-y overflow-hidden rounded-lg border shadow-xs">
          {rows.map(({ tool, usedAt, count }) =>
            tool ? (
              <li key={tool.id} className="flex items-center gap-3 px-4 py-3">
                <ToolIcon tool={tool} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/tools/${tool.slug}`}
                    className="text-foreground text-sm font-medium hover:underline"
                  >
                    {tool.name}
                  </Link>
                  <p className="text-muted-foreground text-xs">
                    {formatRelativeTime(usedAt)} · {pluralize(count, 'uso', 'usos')}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Quitar ${tool.name} del historial`}
                  onClick={() => remove(tool.id)}
                >
                  <X aria-hidden />
                </Button>
              </li>
            ) : null,
          )}
        </ul>
      ) : (
        <EmptyState
          icon={Clock}
          title="Todavía no has usado ninguna herramienta"
          description="Cuando ejecutes una herramienta aparecerá aquí."
          action={
            <Link
              to="/tools?estado=available"
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              Ver herramientas disponibles
            </Link>
          }
        />
      )}
    </div>
  )
}
