import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ProcessingState = 'idle' | 'processing' | 'success' | 'error'

interface Props {
  state: ProcessingState
  message?: string
  className?: string
}

/** Estado de procesamiento anunciado a lectores de pantalla (aria-live). */
export function ProcessingStatus({ state, message, className }: Props) {
  if (state === 'idle') return <div aria-live="polite" className="sr-only" />
  const Icon = state === 'processing' ? Loader2 : state === 'success' ? CheckCircle2 : AlertCircle
  return (
    <div
      aria-live="polite"
      role={state === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-center gap-2 rounded-md px-3 py-2 text-sm',
        state === 'processing' && 'bg-surface-2 text-muted-foreground',
        state === 'success' && 'bg-success-soft text-success',
        state === 'error' && 'bg-destructive-soft text-destructive',
        className,
      )}
    >
      <Icon
        className={cn('size-4 shrink-0', state === 'processing' && 'animate-spin')}
        aria-hidden
      />
      <span>{message}</span>
    </div>
  )
}
