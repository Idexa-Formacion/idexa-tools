import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { ProcessingStatus } from '@/components/files/ProcessingStatus'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { InputField, Segmented, TextAreaField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { utf8Encode } from '@/lib/encoding'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { formatBytes } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { digestAll, HASH_ALGORITHMS, MAX_HASH_FILE, type HashAlgorithm } from './hash'

export default function HashGenerator({ initialFiles, onRun }: ToolComponentProps) {
  const [mode, setMode] = useState<'text' | 'file'>(initialFiles.length ? 'file' : 'text')
  const [text, setText] = useState('')
  const [hashes, setHashes] = useState<Record<HashAlgorithm, string> | null>(null)
  const [fileInfo, setFileInfo] = useState<string>('')
  const [busy, setBusy] = useState(false)
  const [compare, setCompare] = useState('')

  const [textHashes, setTextHashes] = useState<Record<HashAlgorithm, string> | null>(null)
  useEffect(() => {
    if (mode !== 'text' || !text) return
    let cancelled = false
    void digestAll(utf8Encode(text) as BufferSource).then((h) => {
      if (!cancelled) setTextHashes(h)
    })
    return () => {
      cancelled = true
    }
  }, [text, mode])
  useRecordOnce(onRun, mode === 'text' && Boolean(text) && textHashes !== null)
  const shown = mode === 'text' ? (text ? textHashes : null) : hashes

  const hashFile = async (files: File[]) => {
    const file = files[0]
    if (!file) return
    if (file.size > MAX_HASH_FILE) {
      toast.error(`El archivo supera ${formatBytes(MAX_HASH_FILE)}`)
      return
    }
    setBusy(true)
    setFileInfo(`${file.name} · ${formatBytes(file.size)}`)
    try {
      setHashes(await digestAll(await file.arrayBuffer()))
      onRun()
    } finally {
      setBusy(false)
    }
  }
  useInitialFiles(initialFiles, hashFile)

  const normalizedCompare = compare.trim().toLowerCase()

  return (
    <ToolStack>
      <Segmented
        label="Entrada"
        value={mode}
        onChange={(m) => {
          setMode(m)
          setHashes(null)
        }}
        options={[
          { value: 'text', label: 'Texto' },
          { value: 'file', label: 'Archivo' },
        ]}
      />
      {mode === 'text' ? (
        <Panel>
          <TextAreaField
            label="Texto (UTF-8)"
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </Panel>
      ) : (
        <>
          <FileUploader
            onFiles={(f) => void hashFile(f)}
            multiple={false}
            title="Arrastra un archivo para calcular su huella"
            hint={`Hasta ${formatBytes(MAX_HASH_FILE)}. El archivo no se sube.`}
          />
          <ProcessingStatus
            state={busy ? 'processing' : hashes ? 'success' : 'idle'}
            message={busy ? 'Calculando…' : fileInfo}
          />
        </>
      )}
      {shown && (
        <Panel title="Huellas">
          <ul className="space-y-3">
            {HASH_ALGORITHMS.map((a) => {
              const match = normalizedCompare && shown[a] === normalizedCompare
              return (
                <li
                  key={a}
                  className={cn(
                    'border-border rounded-md border p-3',
                    match && 'border-success bg-success-soft',
                  )}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-muted-foreground text-xs font-semibold">
                      {a}
                      {a === 'SHA-1' && ' · no usar para seguridad'}
                    </span>
                    <CopyButton getText={() => shown[a]} variant="ghost" />
                  </div>
                  <code className="block font-mono text-[13px] break-all" data-testid={`hash-${a}`}>
                    {shown[a]}
                  </code>
                </li>
              )
            })}
          </ul>
          <InputField
            label="Comparar con una huella conocida"
            mono
            value={compare}
            onChange={(e) => setCompare(e.target.value)}
            hint={
              normalizedCompare
                ? HASH_ALGORITHMS.some((a) => shown[a] === normalizedCompare)
                  ? '✓ Coincide'
                  : '✗ No coincide con ninguna'
                : 'Pega el hash publicado para verificar la integridad.'
            }
          />
          <p className="text-muted-foreground text-xs">
            MD5 no está disponible en Web Crypto y no se recomienda por ser inseguro.
          </p>
        </Panel>
      )}
    </ToolStack>
  )
}
