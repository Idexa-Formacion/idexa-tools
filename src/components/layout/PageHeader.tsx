import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  icon?: ReactNode
  actions?: ReactNode
  eyebrow?: ReactNode
  className?: string
}

export function PageHeader({
  title,
  description,
  icon,
  actions,
  eyebrow,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn('flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between', className)}
    >
      <div className="flex items-start gap-4">
        {icon}
        <div className="space-y-1.5">
          {eyebrow}
          <h1 className="text-foreground text-2xl font-semibold tracking-tight sm:text-[28px]">
            {title}
          </h1>
          {description && (
            <div className="text-muted-foreground max-w-2xl text-[15px]">{description}</div>
          )}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  )
}
