import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Contenedor estándar de las herramientas. */
export function Panel({
  title,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={cn('border-border bg-surface rounded-lg border shadow-xs', className)}>
      {(title || actions) && (
        <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
          {title && <h2 className="text-foreground text-sm font-semibold">{title}</h2>}
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={cn('space-y-4 p-4', bodyClassName)}>{children}</div>
    </section>
  )
}

export function ToolStack({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('space-y-4', className)}>{children}</div>
}

export function FieldRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid gap-4 sm:grid-cols-2', className)}>{children}</div>
}
