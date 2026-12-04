import { getCategory } from '@/catalog/categories'
import type { ToolMeta } from '@/catalog/types'
import { toneClasses } from '@/lib/tones'
import { cn } from '@/lib/utils'

const sizes = {
  sm: 'size-8 rounded-md [&_svg]:size-4',
  md: 'size-10 rounded-lg [&_svg]:size-5',
  lg: 'size-12 rounded-xl [&_svg]:size-6',
}

export function ToolIcon({
  tool,
  size = 'md',
  className,
}: {
  tool: ToolMeta
  size?: keyof typeof sizes
  className?: string
}) {
  const Icon = tool.icon
  const tone = getCategory(tool.category).tone
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center',
        sizes[size],
        toneClasses[tone],
        className,
      )}
    >
      <Icon aria-hidden />
    </span>
  )
}
