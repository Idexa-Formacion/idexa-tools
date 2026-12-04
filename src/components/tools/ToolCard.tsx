import { Link } from 'react-router'
import { getCategory } from '@/catalog/categories'
import { isRunnable } from '@/catalog/registry'
import type { ToolMeta } from '@/catalog/types'
import { cn } from '@/lib/utils'
import { FavoriteButton } from './FavoriteButton'
import { StatusBadge } from './StatusBadge'
import { ToolIcon } from './ToolIcon'

interface ToolCardProps {
  tool: ToolMeta
  meta?: string
  className?: string
}

export function ToolCard({ tool, meta, className }: ToolCardProps) {
  const runnable = isRunnable(tool)
  return (
    <article
      className={cn(
        'group border-border bg-surface hover:border-border-strong focus-within:border-border-strong relative flex flex-col gap-3 rounded-lg border p-4 shadow-xs transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:shadow-md',
        !runnable && 'bg-surface/70',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <ToolIcon tool={tool} />
        <FavoriteButton tool={tool} className="relative z-10 -mt-1 -mr-1" />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <h3 className="text-foreground text-sm leading-snug font-semibold">
          <Link
            to={`/tools/${tool.slug}`}
            className="focus-visible:after:outline-ring after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2"
          >
            {tool.name}
          </Link>
        </h3>
        <p className="text-muted-foreground line-clamp-2 text-[13px] leading-relaxed">
          {tool.description}
        </p>
      </div>
      <div className="text-muted-foreground flex items-center justify-between gap-2 text-[11px]">
        <span className="truncate">{meta ?? getCategory(tool.category).name}</span>
        {!runnable && <StatusBadge status={tool.status} />}
      </div>
    </article>
  )
}

export function ToolGrid({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4',
        className,
      )}
    >
      {children}
    </div>
  )
}
