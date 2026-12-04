import { ShieldAlert, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { InputField, TextAreaField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { decodeJwt, supportsHmac, timeStatus, verifyHmac } from './jwt'

const TIME_CLAIMS: Record<string, string> = {
  exp: 'Expira',
  iat: 'Emitido',
  nbf: 'Válido desde',
  auth_time: 'Autenticado',
}

function JsonBlock({ title, value }: { title: string; value: object }) {
  const json = JSON.stringify(value, null, 2)
  return (
    <Panel title={title} actions={<CopyButton getText={() => json} variant="ghost" />}>
      <pre
        className="bg-surface-2/50 overflow-auto rounded-md p-3 font-mono text-[13px]"
        data-testid={`jwt-${title.toLowerCase()}`}
      >
        {json}
      </pre>
    </Panel>
  )
}

export default function JwtDecoder({ onRun }: ToolComponentProps) {
  const [token, setToken] = useState('')
  const [secret, setSecret] = useState('')
  const [verified, setVerified] = useState<boolean | null>(null)
  const decoded = useMemo(() => {
    if (!token.trim()) return { jwt: null, error: '' }
    try {
      return { jwt: decodeJwt(token), error: '' }
    } catch (e) {
      return { jwt: null, error: e instanceof Error ? e.message : String(e) }
    }
  }, [token])
  useRecordOnce(onRun, decoded.jwt !== null)
  const jwt = decoded.jwt
  const status = jwt ? timeStatus(jwt.payload) : 'none'

  const verify = async () => {
    if (!jwt) return
    try {
      setVerified(await verifyHmac(jwt, secret))
    } catch {
      setVerified(false)
    }
  }

  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="Token JWT"
          mono
          rows={4}
          value={token}
          onChange={(e) => {
            setToken(e.target.value)
            setVerified(null)
          }}
          error={decoded.error}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…"
          hint="El token se decodifica en tu navegador; no se envía a ningún sitio."
        />
      </Panel>
      {jwt && (
        <>
          <div className="flex flex-wrap gap-2">
            <Badge variant="primary">Algoritmo: {String(jwt.header.alg ?? '—')}</Badge>
            {status === 'valid' && <Badge variant="success">Dentro de su periodo de validez</Badge>}
            {status === 'expired' && (
              <Badge className="bg-destructive-soft text-destructive">Expirado</Badge>
            )}
            {status === 'not-yet' && <Badge variant="warning">Aún no es válido</Badge>}
            {jwt.header.alg === 'none' && (
              <Badge className="bg-destructive-soft text-destructive">Sin firma (alg: none)</Badge>
            )}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <JsonBlock title="Cabecera" value={jwt.header} />
            <JsonBlock title="Payload" value={jwt.payload} />
          </div>
          {Object.keys(TIME_CLAIMS).some((k) => typeof jwt.payload[k] === 'number') && (
            <Panel title="Fechas">
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                {Object.entries(TIME_CLAIMS).map(([k, label]) =>
                  typeof jwt.payload[k] === 'number' ? (
                    <div
                      key={k}
                      className="bg-surface-2/50 flex justify-between gap-3 rounded-md px-3 py-2"
                    >
                      <dt className="text-muted-foreground">
                        {label} <code className="text-xs">({k})</code>
                      </dt>
                      <dd>{new Date((jwt.payload[k] as number) * 1000).toLocaleString('es-ES')}</dd>
                    </div>
                  ) : null,
                )}
              </dl>
            </Panel>
          )}
          <Panel title="Verificar firma">
            {supportsHmac(jwt.header.alg) ? (
              <div className="flex flex-wrap items-end gap-3">
                <InputField
                  label="Secreto compartido"
                  type="password"
                  autoComplete="off"
                  value={secret}
                  onChange={(e) => {
                    setSecret(e.target.value)
                    setVerified(null)
                  }}
                  className="min-w-64 flex-1"
                />
                <Button onClick={() => void verify()} disabled={!secret}>
                  Verificar
                </Button>
                {verified === true && (
                  <p
                    className="text-success flex items-center gap-1.5 pb-2 text-sm font-medium"
                    role="status"
                  >
                    <ShieldCheck className="size-4" aria-hidden /> Firma válida
                  </p>
                )}
                {verified === false && (
                  <p
                    className="text-destructive flex items-center gap-1.5 pb-2 text-sm font-medium"
                    role="alert"
                  >
                    <ShieldAlert className="size-4" aria-hidden /> La firma no coincide
                  </p>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">
                La verificación en el navegador está disponible para HS256, HS384 y HS512. Para
                algoritmos asimétricos (RS*, ES*, PS*) usa la clave pública en tu servidor.
                Decodificar un token <strong className="text-foreground font-medium">no</strong>{' '}
                demuestra que sea auténtico.
              </p>
            )}
          </Panel>
        </>
      )}
    </ToolStack>
  )
}
