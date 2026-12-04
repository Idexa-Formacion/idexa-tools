import { RefreshCw } from 'lucide-react'
import { useCallback, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, InputField, Segmented } from '@/components/tool-kit/fields'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { formatUuid, uuidV4, uuidV7 } from './uuid'

export default function UuidGenerator({ onRun }: ToolComponentProps) {
  const [version, setVersion] = useState<'v4' | 'v7'>('v4')
  const [count, setCount] = useState(5)
  const [uppercase, setUppercase] = useState(false)
  const [hyphens, setHyphens] = useState(true)
  const [braces, setBraces] = useState(false)
  const [list, setList] = useState<string[]>(() => Array.from({ length: 5 }, () => uuidV4()))
  const generate = useCallback(() => {
    const n = Math.min(1000, Math.max(1, Math.floor(count) || 1))
    setList(Array.from({ length: n }, () => (version === 'v4' ? uuidV4() : uuidV7())))
    onRun()
  }, [count, version, onRun])
  const output = list.map((u) => formatUuid(u, { uppercase, hyphens, braces })).join('\n')
  return (
    <ToolStack>
      <Panel>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <Segmented
            label="Versión"
            value={version}
            onChange={setVersion}
            options={[
              { value: 'v4', label: 'v4 aleatorio' },
              { value: 'v7', label: 'v7 ordenable por fecha' },
            ]}
          />
          <InputField
            label="Cantidad (1-1000)"
            type="number"
            min={1}
            max={1000}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-36"
          />
          <Button onClick={generate}>
            <RefreshCw aria-hidden /> Generar
          </Button>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <CheckboxField label="Mayúsculas" checked={uppercase} onChange={setUppercase} />
          <CheckboxField label="Guiones" checked={hyphens} onChange={setHyphens} />
          <CheckboxField label="Llaves { }" checked={braces} onChange={setBraces} />
        </div>
      </Panel>
      <Panel>
        <OutputField
          label={`${list.length} UUID`}
          value={output}
          filename="uuids.txt"
          rows={Math.min(14, Math.max(5, list.length))}
          hint="Generados con crypto.randomUUID / crypto.getRandomValues."
        />
      </Panel>
    </ToolStack>
  )
}
