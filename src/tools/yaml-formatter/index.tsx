import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { Segmented, SelectField, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { useInitialText } from '@/lib/textFile'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Badge } from '@/components/ui/badge'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { formatYaml, jsonToYaml } from './yaml'

type Mode = 'yaml' | 'yaml-json' | 'json-yaml'

export default function YamlFormatter({ initialFiles, onRun }: ToolComponentProps) {
  const [src, setSrc] = useState('')
  const [mode, setMode] = useState<Mode>('yaml')
  const [indent, setIndent] = useState(2)
  useInitialText(
    initialFiles,
    useCallback((t: string) => setSrc(t), []),
  )
  const result = useMemo(() => {
    if (!src.trim()) return { out: '', error: '', docs: 0 }
    try {
      if (mode === 'json-yaml') return { out: jsonToYaml(src, indent), error: '', docs: 1 }
      const r = formatYaml(src, indent)
      return { out: mode === 'yaml' ? r.yaml : r.json, error: '', docs: r.documents }
    } catch (e) {
      return { out: '', error: e instanceof Error ? e.message : String(e), docs: 0 }
    }
  }, [src, mode, indent])
  useRecordOnce(onRun, Boolean(result.out))
  const outExt = mode === 'yaml-json' ? 'json' : 'yaml'
  return (
    <ToolStack>
      <Panel>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <Segmented
            label="Operación"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'yaml', label: 'Validar y formatear YAML' },
              { value: 'yaml-json', label: 'YAML → JSON' },
              { value: 'json-yaml', label: 'JSON → YAML' },
            ]}
          />
          <SelectField
            label="Sangría"
            value={String(indent)}
            onChange={(e) => setIndent(Number(e.target.value))}
            options={[
              { value: '2', label: '2 espacios' },
              { value: '4', label: '4 espacios' },
            ]}
            className="w-36"
          />
        </div>
        <TextAreaField
          label={mode === 'json-yaml' ? 'JSON' : 'YAML'}
          mono
          rows={10}
          value={src}
          onChange={(e) => setSrc(e.target.value)}
          error={result.error}
          action={<LoadTextButton onText={setSrc} accept=".yaml,.yml,.json,.txt,text/*" />}
        />
        {result.out && !result.error && (
          <Badge variant="success" className="w-fit" data-testid="yaml-valid">
            Válido{result.docs > 1 ? ` · ${result.docs} documentos` : ''}
          </Badge>
        )}
      </Panel>
      <Panel>
        <OutputField
          label="Resultado"
          value={result.out}
          filename={`resultado.${outExt}`}
          rows={12}
        />
      </Panel>
    </ToolStack>
  )
}
