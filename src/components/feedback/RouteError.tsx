import { Home } from 'lucide-react'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { ErrorPanel } from './ErrorBoundary'

/** errorElement del router: errores de carga de rutas o módulos (p. ej. chunk no disponible). */
export function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Error desconocido'
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 p-6">
      <ErrorPanel
        title="No se ha podido cargar esta página"
        message={message}
        onRetry={() => window.location.reload()}
      />
      <Link to="/" className={buttonVariants({ variant: 'ghost', className: 'self-center' })}>
        <Home aria-hidden />
        Volver al inicio
      </Link>
    </main>
  )
}
