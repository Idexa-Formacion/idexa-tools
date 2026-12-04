import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, Segmented, TextAreaField } from '@/components/tool-kit/fields'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { decodeHtml, encodeHtml } from './html'

export default function HtmlEncoderDecoder({ onRun }: ToolComponentProps) {
  const [op, setOp] = useState<'encode' | 'decode'>('encode')
  const [nonAscii, setNonAscii] = useState(false)
  const [input, setInput] = useState('')
  const output = useMemo(
    () => (input ? (op === 'encode' ? encodeHtml(input, nonAscii) : decodeHtml(input)) : ''),
    [input, op, nonAscii],
  )
  useRecordOnce(onRun, Boolean(output))
  return (
    <ToolStack>
      <Panel>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <Segmented
            label="Operación"
            value={op}
            onChange={setOp}
            options={[
              { value: 'encode', label: 'Codificar' },
              { value: 'decode', label: 'Decodificar' },
            ]}
          />
          {op === 'encode' && (
            <CheckboxField
              label="Codificar también caracteres no ASCII (á, ñ, €…)"
              checked={nonAscii}
              onChange={setNonAscii}
              className="self-end pb-2"
            />
          )}
        </div>
        <TextAreaField
          label="Entrada"
          mono
          rows={6}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <OutputField label="Resultado" value={output} rows={6} />
      </Panel>
    </ToolStack>
  )
}
