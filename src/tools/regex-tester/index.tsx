import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, InputField, TextAreaField } from '@/components/tool-kit/fields'
import { OutputField } from '@/components/tool-kit/OutputField'
import { FieldRow, Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Badge } from '@/components/ui/badge'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { MAX_MATCHES, type RegexMatch } from './regex'
import { useRegexWorker } from './useRegexWorker'

const FLAGS = [
  { flag: 'g', label: 'g · global' },
  { flag: 'i', label: 'i · ignorar mayúsculas' },
  { flag: 'm', label: 'm · multilínea' },
  { flag: 's', label: 's · el punto incluye saltos' },
  { flag: 'u', label: 'u · Unicode' },
]

function Highlighted({ text, matches }: { text: string; matches: RegexMatch[] }) {
  const parts: React.ReactNode[] = []
  let last = 0
  matches.forEach((m, i) => {
    if (m.end === m.index) return
    parts.push(text.slice(last, m.index))
    parts.push(
      <mark key={i} className="bg-accent/40 text-foreground rounded-sm">
        {text.slice(m.index, m.end)}
      </mark>,
    )
    last = m.end
  })
  parts.push(text.slice(last))
  return (
    <pre
      className="border-border bg-surface-2/40 max-h-72 overflow-auto rounded-md border p-3 font-mono text-[13px] whitespace-pre-wrap"
      data-testid="regex-highlight"
    >
      {parts}
    </pre>
  )
}

export default function RegexTester({ onRun }: ToolComponentProps) {
  const [pattern, setPattern] = useState('\\b(\\w+)@(\\w+)\\.com\\b')
  const [flags, setFlags] = useState('gi')
  const [text, setText] = useState(
    'Contacto: ana@idexa.com, luis@ejemplo.com y soporte@herramientas.org',
  )
  const [useReplace, setUseReplace] = useState(false)
  const [replacement, setReplacement] = useState('[$1 en $2]')
  const { result, running } = useRegexWorker(
    pattern,
    flags,
    text,
    useReplace ? replacement : undefined,
  )
  useRecordOnce(onRun, result.matches.length > 0)
  const toggle = (f: string) => setFlags((cur) => (cur.includes(f) ? cur.replace(f, '') : cur + f))
  const shown = useMemo(() => result.matches.slice(0, 200), [result.matches])

  return (
    <ToolStack>
      <Panel>
        <InputField
          label="Expresión regular"
          mono
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          error={result.error}
          placeholder="p. ej. \d{5}"
        />
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {FLAGS.map((f) => (
            <CheckboxField
              key={f.flag}
              label={f.label}
              checked={flags.includes(f.flag)}
              onChange={() => toggle(f.flag)}
            />
          ))}
        </div>
        <TextAreaField
          label="Texto de prueba"
          mono
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
        />
        <FieldRow>
          <CheckboxField label="Probar sustitución" checked={useReplace} onChange={setUseReplace} />
          {useReplace && (
            <InputField
              label="Reemplazo"
              mono
              value={replacement}
              onChange={(e) => setReplacement(e.target.value)}
              hint="$1, $2… grupos; $<nombre> grupos con nombre; $& coincidencia completa"
            />
          )}
        </FieldRow>
      </Panel>
      <Panel
        title="Coincidencias"
        actions={
          <Badge
            variant={result.matches.length ? 'primary' : 'neutral'}
            aria-live="polite"
            data-testid="match-count"
          >
            {running
              ? 'Evaluando…'
              : `${result.matches.length}${result.truncated ? '+' : ''} coincidencias`}
          </Badge>
        }
      >
        <Highlighted text={text} matches={result.matches} />
        {result.truncated && (
          <p className="text-muted-foreground text-xs">
            Se muestran las primeras {MAX_MATCHES} coincidencias.
          </p>
        )}
        {shown.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground text-xs">
                <tr>
                  <th className="py-1.5 pr-3 font-medium">#</th>
                  <th className="py-1.5 pr-3 font-medium">Posición</th>
                  <th className="py-1.5 pr-3 font-medium">Coincidencia</th>
                  <th className="py-1.5 font-medium">Grupos</th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y font-mono text-[13px]">
                {shown.map((m, i) => (
                  <tr key={i}>
                    <td className="text-muted-foreground py-1.5 pr-3">{i + 1}</td>
                    <td className="text-muted-foreground py-1.5 pr-3">
                      {m.index}–{m.end}
                    </td>
                    <td className="py-1.5 pr-3 break-all">
                      {m.text || <em className="text-muted-foreground">(vacía)</em>}
                    </td>
                    <td className="py-1.5 break-all">
                      {m.groups.map((g, gi) => `$${gi + 1}=${g ?? '∅'}`).join('  ')}
                      {Object.entries(m.named)
                        .map(([k, v]) => `  ${k}=${v ?? '∅'}`)
                        .join('')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {useReplace && result.replaced !== undefined && (
          <OutputField label="Resultado de la sustitución" value={result.replaced} rows={4} />
        )}
      </Panel>
    </ToolStack>
  )
}
