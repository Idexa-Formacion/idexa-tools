import { CheckCircle2, CircleDashed, Clock3 } from 'lucide-react'
import type { ToolStatus } from '@/catalog/types'
import { Badge } from '@/components/ui/badge'

const map: Record<
  ToolStatus,
  { label: string; variant: 'success' | 'warning' | 'outline'; icon: typeof Clock3 }
> = {
  PLANNED: { label: 'Próximamente', variant: 'outline', icon: Clock3 },
  IN_PROGRESS: { label: 'En desarrollo', variant: 'warning', icon: CircleDashed },
  IMPLEMENTED: { label: 'Disponible', variant: 'success', icon: CheckCircle2 },
  TESTED: { label: 'Disponible', variant: 'success', icon: CheckCircle2 },
  RELEASED: { label: 'Disponible', variant: 'success', icon: CheckCircle2 },
}

export function StatusBadge({ status, className }: { status: ToolStatus; className?: string }) {
  const { label, variant, icon: Icon } = map[status]
  return (
    <Badge variant={variant} className={className}>
      <Icon aria-hidden />
      {label}
    </Badge>
  )
}
