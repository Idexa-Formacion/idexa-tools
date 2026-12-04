import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, Segmented, TextAreaField } from '@/components/tool-kit/fields'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { decodeUrl, encodeUrl, parseUrl, type UrlMode } from './url'

export default function UrlEncoderDecoder({ onRun }: ToolComponentProps) {
  const [op, setOp] = useState<'encode' | 'decode'>('encode')
  const [mode, setMode] = useState<UrlMode>('component')
  const [plus, setPlus] = useState(true)
  const [input, setInput] = useState('')
  const result = useMemo(() => {
    if (!input) return { out: '', error: '' }
    try {
      return { out: op === 'encode' ? encodeUrl(input, mode) : decodeUrl(input, plus), error: '' }
    } catch {
      return {
        out: '',
        error: 'Secuencia de escape no válida (p. ej. un % sin dos dígitos hexadecimales).',
      }
    }
  }, [input, op, mode, plus])
  const parsed = useMemo(
    () => parseUrl(op === 'decode' ? result.out || input : input),
    [input, op, result.out],
  )
  useRecordOnce(onRun, Boolean(result.out))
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
          {op === 'encode' ? (
            <Segmented
              label="Alcance"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'component', label: 'Componente (parámetros)' },
                { value: 'full', label: 'URL completa' },
              ]}
            />
          ) : (
            <CheckboxField
              label="Interpretar + como espacio"
              checked={plus}
              onChange={setPlus}
              className="self-end pb-2"
            />
          )}
        </div>
        <TextAreaField
          label="Entrada"
          mono
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          error={result.error}
        />
        <OutputField label="Resultado" value={result.out} rows={4} />
      </Panel>
      {parsed && (
        <Panel title="Partes de la URL">
          <dl className="grid gap-1.5 font-mono text-[13px] sm:grid-cols-[8rem_1fr]">
            <dt className="text-muted-foreground">Protocolo</dt>
            <dd>{parsed.protocol}</dd>
            <dt className="text-muted-foreground">Host</dt>
            <dd className="break-all">{parsed.host}</dd>
            <dt className="text-muted-foreground">Ruta</dt>
            <dd className="break-all">{parsed.pathname}</dd>
            {parsed.hash && (
              <>
                <dt className="text-muted-foreground">Fragmento</dt>
                <dd className="break-all">{parsed.hash}</dd>
              </>
            )}
          </dl>
          {parsed.params.length > 0 && (
            <table className="w-full text-left font-mono text-[13px]">
              <thead className="text-muted-foreground text-xs">
                <tr>
                  <th className="py-1 pr-4 font-medium">Parámetro</th>
                  <th className="py-1 font-medium">Valor decodificado</th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {parsed.params.map(([k, v], i) => (
                  <tr key={i}>
                    <td className="py-1 pr-4 break-all">{k}</td>
                    <td className="py-1 break-all">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      )}
    </ToolStack>
  )
}
