import { Star, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { getToolById } from '@/catalog/registry'
import type { ToolMeta } from '@/catalog/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { ToolCard, ToolGrid } from '@/components/tools/ToolCard'
import { Button, buttonVariants } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { PageLoader } from '@/components/ui/spinner'
import { useFavorites } from '@/features/favorites/store'
import { useDocumentMeta } from '@/lib/useDocumentMeta'

export default function FavoritesPage() {
  useDocumentMeta({ title: 'Favoritos', path: '/favorites', noindex: true })
  const ids = useFavorites((s) => s.ids)
  const hydrated = useFavorites((s) => s.hydrated)
  const clear = useFavorites((s) => s.clear)
  const tools = ids.map(getToolById).filter((t): t is ToolMeta => !!t)

  const onClear = () => {
    const previous = useFavorites.getState().ids
    clear()
    toast('Favoritos eliminados', {
      action: { label: 'Deshacer', onClick: () => useFavorites.setState({ ids: previous }) },
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Favoritos"
        description="Las herramientas que has marcado con la estrella. Se guardan solo en este navegador."
        actions={
          tools.length > 0 ? (
            <Button variant="destructive" size="sm" onClick={onClear}>
              <Trash2 aria-hidden />
              Vaciar favoritos
            </Button>
          ) : undefined
        }
      />
      {!hydrated ? (
        <PageLoader />
      ) : tools.length > 0 ? (
        <ToolGrid>
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </ToolGrid>
      ) : (
        <EmptyState
          icon={Star}
          title="Aún no tienes favoritos"
          description="Pulsa la estrella de cualquier herramienta para guardarla aquí."
          action={
            <Link to="/tools" className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
              Explorar herramientas
            </Link>
          }
        />
      )}
    </div>
  )
}
