import { cn } from '@/lib/utils'
import { crackTime, strengthOf } from './entropy'

const COLORS = ['bg-destructive', 'bg-destructive', 'bg-accent', 'bg-success', 'bg-success']

export function StrengthMeter({ bits }: { bits: number }) {
  const s = strengthOf(bits)
  return (
    <div className="space-y-1.5" data-testid="strength">
      <div className="flex gap-1" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={cn(
              'h-1.5 flex-1 rounded-full',
              i <= s.score ? COLORS[s.score - 1] : 'bg-surface-2',
            )}
          />
        ))}
      </div>
      <p className="text-sm">
        <span className="text-foreground font-medium">{s.label}</span>
        <span className="text-muted-foreground">
          {' '}
          · {Math.round(bits)} bits de entropía · fuerza bruta offline: {crackTime(bits)}
        </span>
      </p>
    </div>
  )
}
