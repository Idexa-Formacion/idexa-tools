import { Compass, Home, Search } from 'lucide-react'
import { Link } from 'react-router'
import { Button, buttonVariants } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { useUi } from '@/features/ui/store'
import { useDocumentMeta } from '@/lib/useDocumentMeta'

export default function NotFoundPage({ embedded = false }: { embedded?: boolean }) {
  useDocumentMeta({ title: 'Página no encontrada', path: '/404', noindex: true })
  const setSearchOpen = useUi((s) => s.setSearchOpen)
  return (
    <div className="py-10">
      {!embedded && <h1 className="sr-only">Página no encontrada</h1>}
      <EmptyState
        icon={Compass}
        title="No encontramos esta página"
        description="Puede que el enlace haya cambiado o que la herramienta no exista."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link to="/" className={buttonVariants({ size: 'sm' })}>
              <Home aria-hidden />
              Ir al inicio
            </Link>
            <Button variant="secondary" size="sm" onClick={() => setSearchOpen(true)}>
              <Search aria-hidden />
              Buscar herramienta
            </Button>
          </div>
        }
      />
    </div>
  )
}
