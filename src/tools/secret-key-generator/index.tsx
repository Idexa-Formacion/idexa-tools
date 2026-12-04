import { RefreshCw } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { Segmented } from '@/components/tool-kit/fields'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { generateKey, type KeyFormat } from './key'

export default function SecretKeyGenerator({ onRun }: ToolComponentProps) {
  const [bits, setBits] = useState<'128' | '192' | '256' | '384' | '512'>('256')
  const [format, setFormat] = useState<KeyFormat>('hex')
  const [nonce, setNonce] = useState(0)
  const key = useMemo(() => {
    void nonce
    return generateKey(Number(bits), format)
  }, [bits, format, nonce])
  const generate = () => setNonce((n) => n + 1)
  return (
    <ToolStack>
      <Panel>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <Segmented
            label="Tamaño"
            value={bits}
            onChange={setBits}
            options={(['128', '192', '256', '384', '512'] as const).map((b) => ({
              value: b,
              label: `${b} bits`,
            }))}
          />
          <Segmented
            label="Formato"
            value={format}
            onChange={setFormat}
            options={[
              { value: 'hex', label: 'Hex' },
              { value: 'base64', label: 'Base64' },
              { value: 'base64url', label: 'Base64URL' },
            ]}
          />
        </div>
        <OutputField
          label="Clave secreta"
          value={key}
          rows={3}
          hint="Adecuada para HMAC (p. ej. secretos JWT HS256: 256 bits), claves de API o cifrado simétrico. Guárdala en un gestor de secretos."
        />
        <Button
          onClick={() => {
            generate()
            onRun()
          }}
        >
          <RefreshCw aria-hidden /> Generar otra
        </Button>
      </Panel>
    </ToolStack>
  )
}
