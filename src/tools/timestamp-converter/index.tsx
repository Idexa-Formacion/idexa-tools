import { Clock } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { InputField, SelectField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { formats, parseTimestamp, relativeFrom } from './timestamp'

const LOCAL_TZ = Intl.DateTimeFormat().resolvedOptions().timeZone
const ZONES = [
  ...new Set([
    LOCAL_TZ,
    'UTC',
    'Europe/Madrid',
    'Atlantic/Canary',
    'Europe/London',
    'America/New_York',
    'America/Mexico_City',
    'America/Bogota',
    'America/Buenos_Aires',
    'Asia/Tokyo',
  ]),
]
const DETECTED = {
  seconds: 'Unix en segundos',
  milliseconds: 'Unix en milisegundos',
  microseconds: 'Unix en microsegundos',
  iso: 'Fecha ISO 8601',
  text: 'Fecha en texto',
}

export default function TimestampConverter({ onRun }: ToolComponentProps) {
  const [input, setInput] = useState(() => String(Math.floor(Date.now() / 1000)))
  const [tz, setTz] = useState(LOCAL_TZ)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const parsed = useMemo(() => parseTimestamp(input), [input])
  const touched = input !== ''
  useRecordOnce(
    onRun,
    touched && parsed !== null && input.length > 0 && input !== String(Math.floor(now / 1000)),
  )
  const f = parsed ? formats(parsed.date, tz) : null
  const rows = f
    ? ([
        ['Unix (segundos)', f.seconds],
        ['Unix (milisegundos)', f.milliseconds],
        ['ISO 8601 (UTC)', f.iso],
        ['RFC 7231 (UTC)', f.utc],
        [`Fecha local (${tz})`, f.local],
        ['Relativo', relativeFrom(parsed?.date ?? new Date(now), now)],
      ] as const)
    : []

  return (
    <ToolStack>
      <Panel>
        <div className="flex flex-wrap items-end gap-3">
          <InputField
            label="Marca de tiempo o fecha"
            mono
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-w-64 flex-1"
            error={
              touched && !parsed
                ? 'No se reconoce el formato. Prueba con 1735689600, 1735689600000 o 2025-01-01T00:00:00Z.'
                : undefined
            }
            hint={parsed ? `Detectado: ${DETECTED[parsed.detected]}` : undefined}
          />
          <Button
            variant="secondary"
            onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}
          >
            <Clock aria-hidden /> Ahora
          </Button>
        </div>
        <SelectField
          label="Zona horaria"
          value={tz}
          onChange={(e) => setTz(e.target.value)}
          options={ZONES.map((z) => ({ value: z, label: z === LOCAL_TZ ? `${z} (la tuya)` : z }))}
          className="max-w-xs"
        />
      </Panel>
      {f && (
        <Panel title="Conversiones" bodyClassName="p-0">
          <ul className="divide-border divide-y">
            {rows.map(([label, value]) => (
              <li
                key={label}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
              >
                <span className="text-muted-foreground text-xs">{label}</span>
                <span className="flex items-center gap-2">
                  <code className="font-mono text-[13px] break-all" data-testid={`ts-${label}`}>
                    {value}
                  </code>
                  <CopyButton
                    getText={() => value}
                    variant="ghost"
                    label=""
                    aria-label={`Copiar ${label}`}
                  />
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <p className="text-muted-foreground text-xs">
        Ahora: <span className="font-mono tabular-nums">{Math.floor(now / 1000)}</span>
      </p>
    </ToolStack>
  )
}
