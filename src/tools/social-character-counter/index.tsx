import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { TextAreaField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { cn } from '@/lib/utils'
import { lengthFor, SOCIAL_LIMITS } from './limits'

export default function SocialCharacterCounter({ onRun }: ToolComponentProps) {
  const [text, setText] = useState('')
  const rows = useMemo(
    () => SOCIAL_LIMITS.map((l) => ({ ...l, length: lengthFor(l, text) })),
    [text],
  )
  useRecordOnce(onRun, text.length > 0)
  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="Texto de la publicación"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder="Escribe tu publicación…"
        />
      </Panel>
      <Panel title="Límites por plataforma" bodyClassName="p-0">
        <ul className="divide-border divide-y">
          {rows.map((r) => {
            const pct = Math.min(100, (r.length / r.limit) * 100)
            const over = r.length > r.limit
            return (
              <li key={r.id} className="px-4 py-3" data-testid={`limit-${r.id}`}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span>
                    <span className="text-foreground font-medium">{r.name}</span>{' '}
                    <span className="text-muted-foreground">· {r.field}</span>
                  </span>
                  <span
                    className={cn(
                      'tabular-nums',
                      over ? 'text-destructive font-semibold' : 'text-muted-foreground',
                    )}
                  >
                    {r.length.toLocaleString('es-ES')} / {r.limit.toLocaleString('es-ES')}
                  </span>
                </div>
                <div
                  className="bg-surface-2 mt-1.5 h-1.5 overflow-hidden rounded-full"
                  role="progressbar"
                  aria-label={`${r.name} ${r.field}`}
                  aria-valuemin={0}
                  aria-valuemax={r.limit}
                  aria-valuenow={Math.min(r.length, r.limit)}
                >
                  <div
                    className={cn(
                      'h-full rounded-full transition-[width]',
                      over ? 'bg-destructive' : pct > 90 ? 'bg-accent' : 'bg-primary',
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {r.note && <p className="text-muted-foreground mt-1 text-xs">{r.note}</p>}
              </li>
            )
          })}
        </ul>
      </Panel>
    </ToolStack>
  )
}
