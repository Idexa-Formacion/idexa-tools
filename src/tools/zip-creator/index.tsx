import { FileArchive, FolderPlus, Trash2, X } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { ProcessingStatus } from '@/components/files/ProcessingStatus'
import { InputField, SelectField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/lib/download'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { createZip } from '../_shared/zip'

const MAX_ZIP_INPUT = 1024 * 1024 * 1024

interface Entry {
  id: number
  file: File
  path: string
}
let seq = 0

export default function ZipCreator({ initialFiles, onRun }: ToolComponentProps) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [name, setName] = useState('archivos')
  const [level, setLevel] = useState<'0' | '1' | '6' | '9'>('6')
  const [state, setState] = useState<'idle' | 'processing' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const folderRef = useRef<HTMLInputElement>(null)

  const add = useCallback((files: File[]) => {
    setEntries((all) => [
      ...all,
      ...files.map((file) => ({
        id: ++seq,
        file,
        path: (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name,
      })),
    ])
    setState('idle')
  }, [])
  useInitialFiles(initialFiles, add)
  const total = entries.reduce((n, e) => n + e.file.size, 0)

  const build = async () => {
    if (total > MAX_ZIP_INPUT) return toast.error(`El total supera ${formatBytes(MAX_ZIP_INPUT)}.`)
    setState('processing')
    setMessage('Comprimiendo…')
    try {
      const files = await Promise.all(
        entries.map(async (e) => ({
          name: e.path,
          data: new Uint8Array(await e.file.arrayBuffer()),
        })),
      )
      const zip = await createZip(files, Number(level) as 0 | 1 | 6 | 9)
      const filename = `${name.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'archivos'}.zip`
      downloadBlob(new Blob([zip as BlobPart], { type: 'application/zip' }), filename)
      setState('success')
      setMessage(`${filename} creado: ${formatBytes(total)} → ${formatBytes(zip.length)}`)
      onRun()
    } catch (e) {
      setState('error')
      setMessage(e instanceof Error ? e.message : 'No se pudo crear el ZIP')
    }
  }

  return (
    <ToolStack>
      <FileUploader
        onFiles={add}
        title="Arrastra archivos o haz clic para añadirlos"
        hint="Se comprimen en tu navegador. Hasta 1 GB en total."
      />
      <div className="flex flex-wrap gap-2">
        <input
          ref={folderRef}
          type="file"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          {...{ webkitdirectory: '', directory: '' }}
          multiple
          onChange={(e) => {
            add(Array.from(e.target.files ?? []))
            e.target.value = ''
          }}
        />
        <Button variant="secondary" size="sm" onClick={() => folderRef.current?.click()}>
          <FolderPlus aria-hidden /> Añadir una carpeta
        </Button>
      </div>
      {entries.length > 0 && (
        <Panel
          title={`${entries.length} archivos · ${formatBytes(total)}`}
          actions={
            <Button variant="ghost" size="sm" onClick={() => setEntries([])}>
              <Trash2 aria-hidden /> Vaciar
            </Button>
          }
          bodyClassName="p-0"
        >
          <ul className="divide-border max-h-72 divide-y overflow-y-auto">
            {entries.map((e) => (
              <li
                key={e.id}
                className="flex items-center gap-3 px-4 py-2 text-sm"
                data-testid="zip-entry"
              >
                <span className="min-w-0 flex-1 truncate font-mono text-[13px]" title={e.path}>
                  {e.path}
                </span>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {formatBytes(e.file.size)}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Quitar ${e.path}`}
                  onClick={() => setEntries((all) => all.filter((x) => x.id !== e.id))}
                >
                  <X aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
          <div className="border-border grid gap-4 border-t p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <InputField
              label="Nombre del ZIP"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <SelectField
              label="Compresión"
              value={level}
              onChange={(e) => setLevel(e.target.value as typeof level)}
              options={[
                { value: '0', label: 'Sin comprimir (más rápido)' },
                { value: '1', label: 'Rápida' },
                { value: '6', label: 'Equilibrada' },
                { value: '9', label: 'Máxima' },
              ]}
            />
            <Button onClick={() => void build()} disabled={state === 'processing'}>
              <FileArchive aria-hidden /> Crear ZIP
            </Button>
          </div>
        </Panel>
      )}
      <ProcessingStatus state={state} message={message} />
    </ToolStack>
  )
}
