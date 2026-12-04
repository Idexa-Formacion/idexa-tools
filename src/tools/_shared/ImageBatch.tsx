import {
  CheckCircle2,
  Download,
  FileArchive,
  Loader2,
  Play,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { FileUploader } from '@/components/files/FileUploader'
import { Panel } from '@/components/tool-kit/Panel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/lib/download'
import { formatBytes } from '@/lib/format'
import { useObjectUrl } from '@/lib/useObjectUrl'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { cn } from '@/lib/utils'
import { MAX_IMAGE_FILE } from './image'
import { zipBlobs } from './zip'

export interface BatchOutput {
  blob: Blob
  name: string
  width?: number
  height?: number
  note?: string
}

interface Item {
  id: number
  file: File
  status: 'idle' | 'processing' | 'done' | 'error'
  output?: BatchOutput
  error?: string
}

interface ImageBatchProps {
  accept: string
  process: (file: File) => Promise<BatchOutput>
  /** Al cambiar, los resultados anteriores dejan de ser válidos. */
  optionsKey: string
  runLabel: string
  onRun: () => void
  initialFiles: File[]
  options: ReactNode
  hint?: ReactNode
  multiple?: boolean
  zipName?: string
  /** Comparar tamaños (útil en compresores). */
  showSavings?: boolean
}

let nextId = 0

function Thumb({ blob, alt }: { blob: Blob; alt: string }) {
  const url = useObjectUrl(blob)
  return (
    <span className="border-border flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-[repeating-conic-gradient(var(--surface-2)_0%_25%,transparent_0%_50%)] bg-[length:12px_12px]">
      {url && <img src={url} alt={alt} className="size-full object-contain" loading="lazy" />}
    </span>
  )
}

export function ImageBatch({
  accept,
  process,
  optionsKey,
  runLabel,
  onRun,
  initialFiles,
  options,
  hint,
  multiple = true,
  zipName = 'imagenes.zip',
  showSavings = false,
}: ImageBatchProps) {
  const [items, setItems] = useState<Item[]>([])
  const [running, setRunning] = useState(false)
  const lastKey = useRef(optionsKey)

  useEffect(() => {
    if (lastKey.current === optionsKey) return
    lastKey.current = optionsKey
    setItems((all) => all.map((i) => ({ id: i.id, file: i.file, status: 'idle' })))
  }, [optionsKey])

  const add = useCallback(
    (files: File[]) => {
      const ok = files.filter((f) => f.size <= MAX_IMAGE_FILE)
      if (ok.length < files.length)
        toast.warning(
          `${files.length - ok.length} archivo(s) superan ${formatBytes(MAX_IMAGE_FILE)} y se han omitido.`,
        )
      setItems((all) =>
        [
          ...(multiple ? all : []),
          ...ok.map((file) => ({ id: ++nextId, file, status: 'idle' as const })),
        ].slice(0, multiple ? 100 : 1),
      )
    },
    [multiple],
  )
  useInitialFiles(initialFiles, add)

  const runAll = async () => {
    setRunning(true)
    let ok = 0
    for (const item of items) {
      if (item.status === 'done') {
        ok++
        continue
      }
      setItems((all) =>
        all.map((i) => (i.id === item.id ? { ...i, status: 'processing', error: undefined } : i)),
      )
      try {
        const output = await process(item.file)
        ok++
        setItems((all) => all.map((i) => (i.id === item.id ? { ...i, status: 'done', output } : i)))
      } catch (e) {
        setItems((all) =>
          all.map((i) =>
            i.id === item.id
              ? { ...i, status: 'error', error: e instanceof Error ? e.message : String(e) }
              : i,
          ),
        )
      }
    }
    setRunning(false)
    if (ok > 0) onRun()
  }

  const done = items.filter((i) => i.output)
  const totalIn = done.reduce((n, i) => n + i.file.size, 0)
  const totalOut = done.reduce((n, i) => n + (i.output?.blob.size ?? 0), 0)

  const downloadAll = async () => {
    if (done.length === 1 && done[0]?.output)
      return downloadBlob(done[0].output.blob, done[0].output.name)
    downloadBlob(
      await zipBlobs(
        done.map((i) => ({ name: i.output?.name ?? 'imagen', blob: i.output?.blob ?? new Blob() })),
      ),
      zipName,
    )
  }

  return (
    <div className="space-y-4">
      <FileUploader
        onFiles={add}
        accept={accept}
        multiple={multiple}
        title={
          multiple
            ? 'Arrastra imágenes o haz clic para elegirlas'
            : 'Arrastra una imagen o haz clic para elegirla'
        }
        hint={
          hint ?? `Hasta ${formatBytes(MAX_IMAGE_FILE)} por imagen. Se procesan en tu navegador.`
        }
      />
      <Panel title="Opciones">{options}</Panel>
      {items.length > 0 && (
        <Panel
          title={`${items.length} ${items.length === 1 ? 'imagen' : 'imágenes'}`}
          actions={
            <>
              <Button variant="ghost" size="sm" onClick={() => setItems([])} disabled={running}>
                <Trash2 aria-hidden /> Vaciar
              </Button>
              <Button
                size="sm"
                onClick={() => void runAll()}
                disabled={running || items.every((i) => i.status === 'done')}
              >
                {running ? <Loader2 className="animate-spin" aria-hidden /> : <Play aria-hidden />}{' '}
                {runLabel}
              </Button>
              {done.length > 0 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void downloadAll()}
                  disabled={running}
                >
                  {done.length > 1 ? <FileArchive aria-hidden /> : <Download aria-hidden />}{' '}
                  {done.length > 1 ? 'Descargar todo (ZIP)' : 'Descargar'}
                </Button>
              )}
            </>
          }
          bodyClassName="p-0"
        >
          <ul className="divide-border divide-y" aria-live="polite">
            {items.map((item) => {
              const out = item.output
              const delta = out ? Math.round((1 - out.blob.size / item.file.size) * 100) : 0
              return (
                <li
                  key={item.id}
                  className="flex items-center gap-3 px-4 py-3"
                  data-testid="batch-item"
                >
                  <Thumb blob={out?.blob ?? item.file} alt={item.file.name} />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p
                      className="text-foreground truncate text-sm font-medium"
                      title={item.file.name}
                    >
                      {out?.name ?? item.file.name}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {formatBytes(item.file.size)}
                      {out && (
                        <>
                          {' → '}
                          <span
                            className="text-foreground font-medium"
                            data-testid="batch-output-size"
                          >
                            {formatBytes(out.blob.size)}
                          </span>
                          {out.width && out.height ? ` · ${out.width}×${out.height} px` : ''}
                        </>
                      )}
                    </p>
                    {out?.note && <p className="text-muted-foreground text-xs">{out.note}</p>}
                    {item.error && (
                      <p className="text-destructive flex items-center gap-1 text-xs" role="alert">
                        <AlertCircle className="size-3" aria-hidden /> {item.error}
                      </p>
                    )}
                  </div>
                  {showSavings && out && (
                    <Badge
                      variant={delta > 0 ? 'success' : 'warning'}
                      className={cn(delta <= 0 && 'hidden sm:inline-flex')}
                    >
                      {delta > 0 ? `−${delta} %` : `+${-delta} %`}
                    </Badge>
                  )}
                  {item.status === 'processing' && (
                    <Loader2
                      className="text-muted-foreground size-4 animate-spin"
                      aria-label="Procesando"
                    />
                  )}
                  {item.status === 'done' && out && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Descargar ${out.name}`}
                      onClick={() => downloadBlob(out.blob, out.name)}
                    >
                      <Download aria-hidden />
                    </Button>
                  )}
                  {item.status === 'done' && (
                    <CheckCircle2 className="text-success size-4" aria-hidden />
                  )}
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Quitar ${item.file.name}`}
                    disabled={running}
                    onClick={() => setItems((all) => all.filter((i) => i.id !== item.id))}
                  >
                    <X aria-hidden />
                  </Button>
                </li>
              )
            })}
          </ul>
          {showSavings && done.length > 0 && (
            <p
              className="border-border text-muted-foreground border-t px-4 py-2.5 text-sm"
              data-testid="batch-total"
            >
              Total: {formatBytes(totalIn)} →{' '}
              <strong className="text-foreground">{formatBytes(totalOut)}</strong>
              {totalIn > 0 &&
                ` (${totalOut < totalIn ? '−' : '+'}${Math.abs(Math.round((1 - totalOut / totalIn) * 100))} %)`}
            </p>
          )}
        </Panel>
      )}
    </div>
  )
}
