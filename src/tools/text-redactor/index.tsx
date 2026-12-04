import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, Segmented, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { useInitialText } from '@/lib/textFile'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Badge } from '@/components/ui/badge'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { KIND_LABEL, redact, type RedactKind, type RedactStyle } from './redact'

const ALL = Object.keys(KIND_LABEL) as RedactKind[]

export default function TextRedactor({ initialFiles, onRun }: ToolComponentProps) {
  const [text, setText] = useState('')
  const [kinds, setKinds] = useState<RedactKind[]>(['email', 'phone', 'dni', 'iban', 'card'])
  const [style, setStyle] = useState<RedactStyle>('tag')
  useInitialText(
    initialFiles,
    useCallback((t: string) => setText(t), []),
  )
  const result = useMemo(() => redact(text, kinds, style), [text, kinds, style])
  const total = Object.values(result.counts).reduce((a, b) => a + b, 0)
  useRecordOnce(onRun, total > 0)
  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="Texto con datos personales"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Pega aquí un correo, un acta, un registro…"
          action={<LoadTextButton onText={setText} />}
        />
        <fieldset className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <legend className="text-foreground mb-2 text-[13px] font-medium">Detectar</legend>
          {ALL.map((k) => (
            <CheckboxField
              key={k}
              label={KIND_LABEL[k]}
              checked={kinds.includes(k)}
              onChange={(v) => setKinds((cur) => (v ? [...cur, k] : cur.filter((x) => x !== k)))}
            />
          ))}
        </fieldset>
        <Segmented
          label="Sustituir por"
          value={style}
          onChange={setStyle}
          options={[
            { value: 'tag', label: '[ETIQUETA]' },
            { value: 'block', label: '█████' },
            { value: 'partial', label: 'Parcial (****1234)' },
          ]}
        />
      </Panel>
      <Panel>
        {total > 0 && (
          <div className="flex flex-wrap gap-1.5" data-testid="redact-counts">
            {ALL.filter((k) => result.counts[k] > 0).map((k) => (
              <Badge key={k} variant="primary">
                {KIND_LABEL[k]}: {result.counts[k]}
              </Badge>
            ))}
          </div>
        )}
        <OutputField
          label="Texto anonimizado"
          value={text ? result.output : ''}
          filename="texto-anonimizado.txt"
          mono={false}
          rows={8}
        />
        <p className="text-muted-foreground text-xs">
          Los DNI/NIE, IBAN y tarjetas se validan (letra de control, módulo 97, Luhn) para reducir
          falsos positivos. La detección automática no es infalible: revisa el resultado antes de
          compartirlo.
        </p>
      </Panel>
    </ToolStack>
  )
}
