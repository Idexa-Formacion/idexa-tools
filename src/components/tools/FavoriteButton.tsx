import { Star } from 'lucide-react'
import { toast } from 'sonner'
import type { ToolMeta } from '@/catalog/types'
import { Button } from '@/components/ui/button'
import { useFavorites } from '@/features/favorites/store'
import { cn } from '@/lib/utils'

interface FavoriteButtonProps {
  tool: ToolMeta
  className?: string
  withLabel?: boolean
}

export function FavoriteButton({ tool, className, withLabel = false }: FavoriteButtonProps) {
  const active = useFavorites((s) => s.ids.includes(tool.id))
  const toggle = useFavorites((s) => s.toggle)

  const onClick = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    const added = toggle(tool.id)
    toast.success(added ? 'Añadida a favoritos' : 'Quitada de favoritos', {
      description: tool.name,
    })
  }

  const label = active ? `Quitar ${tool.name} de favoritos` : `Añadir ${tool.name} a favoritos`

  return (
    <Button
      variant={withLabel ? 'secondary' : 'ghost'}
      size={withLabel ? 'md' : 'icon-sm'}
      aria-pressed={active}
      aria-label={withLabel ? undefined : label}
      title={withLabel ? undefined : label}
      onClick={onClick}
      className={cn(active && 'text-accent hover:text-accent', className)}
    >
      <Star className={cn(active && 'fill-current')} aria-hidden />
      {withLabel && (active ? 'En favoritos' : 'Añadir a favoritos')}
    </Button>
  )
}
