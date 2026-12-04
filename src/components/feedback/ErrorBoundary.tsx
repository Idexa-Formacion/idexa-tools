import { AlertTriangle, RotateCcw } from 'lucide-react'
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { isChunkLoadError } from './chunkError'

interface Props {
  children: ReactNode
  /** Cambiar esta clave reinicia el boundary (p. ej. al cambiar de ruta). */
  resetKey?: string
  title?: string
}

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    // Solo consola local: no se envía nada a servicios externos.
    console.error('[Idexatools] Error de interfaz', error, info.componentStack)
  }

  override componentDidUpdate(prev: Props) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null })
  }

  override render() {
    if (!this.state.error) return this.props.children
    if (isChunkLoadError(this.state.error)) {
      return (
        <ErrorPanel
          title="No se pudo cargar esta herramienta"
          message={
            import.meta.env.DEV
              ? 'No se pudo descargar el módulo de la herramienta. En desarrollo suele deberse a dependencias sin instalar: ejecuta «npm install» y reinicia el servidor.'
              : 'Puede que la aplicación se haya actualizado o que se haya perdido la conexión. Recarga la página para obtener la versión actual.'
          }
          retryLabel="Recargar página"
          onRetry={() => window.location.reload()}
          plainMessage
        />
      )
    }
    return (
      <ErrorPanel
        title={this.props.title ?? 'Algo ha fallado al mostrar esta sección'}
        message={this.state.error.message}
        onRetry={() => this.setState({ error: null })}
      />
    )
  }
}

export function ErrorPanel({
  title,
  message,
  onRetry,
  retryLabel = 'Reintentar',
  plainMessage = false,
}: {
  title: string
  message?: string
  onRetry?: () => void
  retryLabel?: string
  plainMessage?: boolean
}) {
  return (
    <div
      role="alert"
      className="border-destructive/30 bg-destructive-soft/40 flex flex-col items-center gap-3 rounded-lg border px-6 py-10 text-center"
    >
      <AlertTriangle className="text-destructive size-6" aria-hidden />
      <div className="space-y-1">
        <p className="text-foreground text-sm font-semibold">{title}</p>
        {message && (
          <p
            className={
              plainMessage
                ? 'text-muted-foreground max-w-md text-sm'
                : 'text-muted-foreground max-w-md font-mono text-xs break-words'
            }
          >
            {message}
          </p>
        )}
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RotateCcw aria-hidden />
          {retryLabel}
        </Button>
      )}
    </div>
  )
}
