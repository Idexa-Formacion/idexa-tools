import QRCode from 'qrcode'
import { Download } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import {
  CheckboxField,
  InputField,
  RangeField,
  Segmented,
  SelectField,
  TextAreaField,
} from '@/components/tool-kit/fields'
import { FieldRow, Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob, downloadText } from '@/lib/download'
import { emailPayload, phonePayload, wifiPayload, type QrKind, type WifiData } from './qr'

type Level = 'L' | 'M' | 'Q' | 'H'

export default function QrCodeGenerator({ onRun }: ToolComponentProps) {
  const [kind, setKind] = useState<QrKind>('url')
  const [url, setUrl] = useState('https://tools.idexaformacion.com')
  const [text, setText] = useState('')
  const [wifi, setWifi] = useState<WifiData>({
    ssid: '',
    password: '',
    security: 'WPA',
    hidden: false,
  })
  const [email, setEmail] = useState({ to: '', subject: '', body: '' })
  const [phone, setPhone] = useState('')
  const [level, setLevel] = useState<Level>('M')
  const [size, setSize] = useState(512)
  const [fg, setFg] = useState('#1d1a22')
  const [bg, setBg] = useState('#ffffff')
  const [svg, setSvg] = useState('')
  const [error, setError] = useState('')

  const payload = useMemo(() => {
    switch (kind) {
      case 'url':
        return url.trim()
      case 'text':
        return text
      case 'wifi':
        return wifi.ssid ? wifiPayload(wifi) : ''
      case 'email':
        return email.to ? emailPayload(email.to, email.subject, email.body) : ''
      case 'phone':
        return phone ? phonePayload(phone) : ''
    }
  }, [kind, url, text, wifi, email, phone])

  useEffect(() => {
    if (!payload) return
    let cancelled = false
    QRCode.toString(payload, {
      type: 'svg',
      errorCorrectionLevel: level,
      margin: 2,
      color: { dark: fg, light: bg },
    })
      .then((s) => {
        if (!cancelled) {
          setSvg(s)
          setError('')
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setSvg('')
          setError(e instanceof Error ? e.message : 'No se pudo generar el código')
        }
      })
    return () => {
      cancelled = true
    }
  }, [payload, level, fg, bg])

  const downloadPng = async () => {
    const dataUrl = await QRCode.toDataURL(payload, {
      errorCorrectionLevel: level,
      margin: 2,
      width: size,
      color: { dark: fg, light: bg },
    })
    downloadBlob(await (await fetch(dataUrl)).blob(), 'codigo-qr.png')
    onRun()
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Panel>
        <Segmented
          label="Contenido"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'url', label: 'Enlace' },
            { value: 'text', label: 'Texto' },
            { value: 'wifi', label: 'Wi-Fi' },
            { value: 'email', label: 'Email' },
            { value: 'phone', label: 'Teléfono' },
          ]}
        />
        {kind === 'url' && (
          <InputField label="URL" type="url" value={url} onChange={(e) => setUrl(e.target.value)} />
        )}
        {kind === 'text' && (
          <TextAreaField
            label="Texto"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        )}
        {kind === 'wifi' && (
          <FieldRow>
            <InputField
              label="Nombre de la red (SSID)"
              value={wifi.ssid}
              onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
            />
            <SelectField
              label="Seguridad"
              value={wifi.security}
              onChange={(e) =>
                setWifi({ ...wifi, security: e.target.value as WifiData['security'] })
              }
              options={[
                { value: 'WPA', label: 'WPA/WPA2/WPA3' },
                { value: 'WEP', label: 'WEP' },
                { value: 'nopass', label: 'Sin contraseña' },
              ]}
            />
            {wifi.security !== 'nopass' && (
              <InputField
                label="Contraseña"
                value={wifi.password}
                onChange={(e) => setWifi({ ...wifi, password: e.target.value })}
                autoComplete="off"
              />
            )}
            <CheckboxField
              label="Red oculta"
              checked={wifi.hidden}
              onChange={(hidden) => setWifi({ ...wifi, hidden })}
              className="self-end pb-2"
            />
          </FieldRow>
        )}
        {kind === 'email' && (
          <FieldRow>
            <InputField
              label="Destinatario"
              type="email"
              value={email.to}
              onChange={(e) => setEmail({ ...email, to: e.target.value })}
            />
            <InputField
              label="Asunto"
              value={email.subject}
              onChange={(e) => setEmail({ ...email, subject: e.target.value })}
            />
            <TextAreaField
              label="Mensaje"
              rows={3}
              className="sm:col-span-2"
              value={email.body}
              onChange={(e) => setEmail({ ...email, body: e.target.value })}
            />
          </FieldRow>
        )}
        {kind === 'phone' && (
          <InputField
            label="Teléfono"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+34 600 000 000"
          />
        )}
        <div className="border-border grid gap-4 border-t pt-4 sm:grid-cols-2">
          <SelectField
            label="Corrección de errores"
            value={level}
            onChange={(e) => setLevel(e.target.value as Level)}
            options={[
              { value: 'L', label: 'Baja (7 %)' },
              { value: 'M', label: 'Media (15 %)' },
              { value: 'Q', label: 'Alta (25 %)' },
              { value: 'H', label: 'Máxima (30 %)' },
            ]}
          />
          <RangeField
            label="Tamaño PNG"
            value={size}
            min={128}
            max={2048}
            step={64}
            onChange={setSize}
            format={(v) => `${v} px`}
          />
          <InputField
            label="Color"
            type="color"
            value={fg}
            onChange={(e) => setFg(e.target.value)}
          />
          <InputField
            label="Fondo"
            type="color"
            value={bg}
            onChange={(e) => setBg(e.target.value)}
          />
        </div>
      </Panel>
      <Panel title="Vista previa">
        {payload && svg ? (
          // SVG generado localmente por la librería qrcode a partir de texto: no contiene scripts.
          <div
            className="mx-auto aspect-square w-full max-w-72 [&_svg]:size-full"
            data-testid="qr-preview"
            role="img"
            aria-label="Código QR generado"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <p className="text-muted-foreground py-16 text-center text-sm">
            {error || 'Completa el contenido para generar el código.'}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button disabled={!payload || !svg} onClick={() => void downloadPng()}>
            <Download aria-hidden /> PNG
          </Button>
          <Button
            variant="secondary"
            disabled={!payload || !svg}
            onClick={() => {
              downloadText(svg, 'codigo-qr.svg', 'image/svg+xml')
              onRun()
            }}
          >
            <Download aria-hidden /> SVG
          </Button>
        </div>
        <p className="text-muted-foreground text-xs">
          Comprueba el código con la cámara del móvil antes de imprimirlo. Mantén buen contraste
          entre color y fondo.
        </p>
      </Panel>
    </div>
  )
}
