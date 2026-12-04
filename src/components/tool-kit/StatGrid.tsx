import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface Stat {
  label: string
  value: ReactNode
  hint?: string
}

export function StatGrid({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4', className)}>
      {stats.map((s) => (
        <div
          key={s.label}
          className="border-border bg-surface-2/50 flex flex-col-reverse rounded-lg border px-3 py-2.5"
        >
          <dt className="text-muted-foreground text-xs">
            {s.label}
            {s.hint && <span className="block text-[11px]">{s.hint}</span>}
          </dt>
          <dd
            className="text-foreground text-xl font-semibold tracking-tight tabular-nums"
            data-testid={`stat-${s.label}`}
          >
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
