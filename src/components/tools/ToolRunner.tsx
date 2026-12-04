import {
  lazy,
  Suspense,
  useCallback,
  useState,
  type ComponentType,
  type LazyExoticComponent,
} from 'react'
import { toolImplementations } from '@/catalog/implementations'
import type { ToolComponentProps, ToolMeta } from '@/catalog/types'
import { ErrorBoundary, ErrorPanel } from '@/components/feedback/ErrorBoundary'
import { Spinner } from '@/components/ui/spinner'
import { useFileHandoff } from '@/features/drop/store'
import { useHistory } from '@/features/history/store'

/** Componentes diferidos creados una sola vez; lazy() no descarga nada hasta que se renderizan. */
const lazyTools: Record<
  string,
  LazyExoticComponent<ComponentType<ToolComponentProps>>
> = Object.fromEntries(
  Object.entries(toolImplementations).map(([id, loader]) => [id, lazy(loader)]),
)

/**
 * Carga diferida y ejecución de una herramienta. Cada implementación es un chunk independiente,
 * con su propio límite de errores. Entrega los archivos recibidos desde Universal Drop y
 * registra el uso en el historial solo cuando la herramienta ejecuta su operación.
 */
export function ToolRunner({ tool }: { tool: ToolMeta }) {
  const Implementation = lazyTools[tool.id]
  const take = useFileHandoff((s) => s.take)
  const [initialFiles] = useState(() => take(tool.id))
  const record = useHistory((s) => s.record)
  const onRun = useCallback(() => record(tool.id), [record, tool.id])

  if (!Implementation) {
    return (
      <ErrorPanel title="Esta herramienta no tiene implementación registrada" message={tool.id} />
    )
  }

  return (
    <ErrorBoundary resetKey={tool.id} title="La herramienta ha encontrado un error">
      <Suspense
        fallback={
          <div className="border-border bg-surface text-muted-foreground flex items-center justify-center gap-3 rounded-lg border py-16 text-sm">
            <Spinner label="Cargando herramienta" /> Cargando herramienta…
          </div>
        }
      >
        <Implementation tool={tool} initialFiles={initialFiles} onRun={onRun} />
      </Suspense>
    </ErrorBoundary>
  )
}
