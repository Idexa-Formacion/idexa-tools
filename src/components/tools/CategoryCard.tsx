import { Link } from 'react-router'
import { countToolsByCategory } from '@/catalog/registry'
import type { Category } from '@/catalog/types'
import { pluralize } from '@/lib/format'
import { toneClasses } from '@/lib/tones'
import { cn } from '@/lib/utils'

export function CategoryCard({ category }: { category: Category }) {
  const Icon = category.icon
  const count = countToolsByCategory(category.id)
  return (
    <Link
      to={`/category/${category.slug}`}
      className="group border-border bg-surface hover:border-border-strong flex items-center gap-3 rounded-lg border p-3 shadow-xs transition-[border-color,box-shadow] hover:shadow-sm"
    >
      <span
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-lg',
          toneClasses[category.tone],
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="text-foreground block text-sm font-medium">{category.name}</span>
        <span className="text-muted-foreground block text-xs">
          {pluralize(count, 'herramienta', 'herramientas')}
        </span>
      </span>
    </Link>
  )
}
