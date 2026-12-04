import { ArrowDownUp, Download } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { CheckboxField, Segmented, TextAreaField } from '@/components/tool-kit/fields'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/lib/download'
import { bytesToBase64 } from '@/lib/encoding'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { decodeToText, encodeText, MAX_BASE64_FILE } from './base64'
import { formatBytes } from '@/lib/format'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { toast } from 'sonner'

type Mode = 'encode' | 'decode' | 'file'

export default function Base64Tool({ initialFiles, onRun }: ToolComponentProps) {
  const [mode, setMode] = useState<Mode>(initialFiles.length ? 'file' : 'encode')
  const [input, setInput] = useState('')
  const [urlSafe, setUrlSafe] = useState(false)
  const [fileResult, setFileResult] = useState<{
    name: string
    size: number
    base64: string
    mime: string
  } | null>(null)
  const [dataUrl, setDataUrl] = useState(false)

  const result = useMemo(() => {
    if (!input) return { output: '', error: '', bytes: null as Uint8Array | null, binary: false }
    try {
      if (mode === 'encode')
        return { output: encodeText(input, urlSafe), error: '', bytes: null, binary: false }
      const d = decodeToText(input.replace(/^data:[^,]*,/, ''))
      return { output: d.binary ? '' : d.text, error: '', bytes: d.bytes, binary: d.binary }
    } catch {
      return { output: '', error: 'El texto no es Base64 válido.', bytes: null, binary: false }
    }
  }, [input, mode, urlSafe])
  useRecordOnce(onRun, Boolean(result.output) || result.binary || fileResult !== null)

  const encodeFile = async (files: File[]) => {
    const file = files[0]
    if (!file) return
    if (file.size > MAX_BASE64_FILE) {
      toast.error(`El archivo supera ${formatBytes(MAX_BASE64_FILE)}`)
      return
    }
    const bytes = new Uint8Array(await file.arrayBuffer())
    setFileResult({
      name: file.name,
      size: file.size,
      base64: bytesToBase64(bytes),
      mime: file.type || 'application/octet-stream',
    })
  }
  useInitialFiles(initialFiles, encodeFile)

  return (
    <ToolStack>
      <Segmented
        label="Operación"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'encode', label: 'Codificar texto' },
          { value: 'decode', label: 'Decodificar' },
          { value: 'file', label: 'Archivo → Base64' },
        ]}
      />
      {mode === 'file' ? (
        <>
          <FileUploader
            onFiles={(f) => void encodeFile(f)}
            multiple={false}
            title="Arrastra un archivo o haz clic para convertirlo a Base64"
            hint={`Hasta ${formatBytes(MAX_BASE64_FILE)}`}
          />
          {fileResult && (
            <Panel title={`${fileResult.name} · ${formatBytes(fileResult.size)}`}>
              <CheckboxField
                label="Formato data URL (para incrustar en HTML/CSS)"
                checked={dataUrl}
                onChange={setDataUrl}
              />
              <OutputField
                label="Base64"
                value={
                  dataUrl
                    ? `data:${fileResult.mime};base64,${fileResult.base64}`
                    : fileResult.base64
                }
                filename={`${fileResult.name}.b64.txt`}
                rows={8}
              />
            </Panel>
          )}
        </>
      ) : (
        <Panel>
          <TextAreaField
            label={mode === 'encode' ? 'Texto' : 'Base64 (estándar, URL-safe o data URL)'}
            mono={mode === 'decode'}
            rows={6}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            error={result.error}
          />
          {mode === 'encode' && (
            <CheckboxField
              label="Variante URL-safe (- y _, sin relleno)"
              checked={urlSafe}
              onChange={setUrlSafe}
            />
          )}
          {result.binary && result.bytes ? (
            <div className="bg-surface-2/60 flex flex-wrap items-center gap-3 rounded-md p-3 text-sm">
              <span>
                El contenido decodificado es binario ({formatBytes(result.bytes.length)}).
              </span>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  result.bytes &&
                  downloadBlob(new Blob([result.bytes as BlobPart]), 'decodificado.bin')
                }
              >
                <Download aria-hidden /> Descargar archivo
              </Button>
            </div>
          ) : (
            <OutputField
              label={mode === 'encode' ? 'Base64' : 'Texto decodificado'}
              value={result.output}
              rows={6}
            />
          )}
          <Button
            variant="ghost"
            size="sm"
            disabled={!result.output}
            onClick={() => {
              setInput(result.output)
              setMode(mode === 'encode' ? 'decode' : 'encode')
            }}
          >
            <ArrowDownUp aria-hidden /> Usar resultado como entrada
          </Button>
        </Panel>
      )}
    </ToolStack>
  )
}
