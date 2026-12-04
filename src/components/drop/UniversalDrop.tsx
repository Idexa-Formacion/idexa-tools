import {
  AlertTriangle,
  ArrowRight,
  ClipboardPaste,
  FileQuestion,
  FolderOpen,
  Lock,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { isRunnable } from '@/catalog/registry'
import type { ToolMeta } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { StatusBadge } from '@/components/tools/StatusBadge'
import { ToolIcon } from '@/components/tools/ToolIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { DEFAULT_MAX_FILE_SIZE } from '@/config/site'
import {
  canReadClipboardImages,
  filesFromPasteEvent,
  readClipboardImages,
} from '@/features/drop/clipboard'
import { useFileHandoff } from '@/features/drop/store'
import { useUniversalDrop, type DroppedFile } from '@/features/drop/useUniversalDrop'
import { getCompatibleTools } from '@/features/files/compatibility'
import { openFilePicker } from '@/lib/filePicker'
import { formatBytes } from '@/lib/format'
import { isEditableTarget } from '@/lib/platform'

const ACCEPTED = [
  'Imagen',
  'PDF',
  'CSV',
  'JSON',
  'XML',
  'Texto',
  'ZIP',
  'Audio',
  'Vídeo',
  'SVG',
  'Fuentes',
]

const METHOD_LABEL = {
  signature: 'Firma binaria',
  content: 'Contenido',
  extension: 'Extensión',
  none: 'Sin identificar',
}

function compatibleWithAll(items: DroppedFile[]): ToolMeta[] {
  if (items.length === 0) return []
  const lists = items.map((i) => getCompatibleTools(i.detection))
  const [first, ...rest] = lists
  return (first ?? []).filter((tool) => rest.every((l) => l.includes(tool)))
}

function FileRow({ item }: { item: DroppedFile }) {
  const { file, detection } = item
  return (
    <li className="flex items-start gap-3 py-2.5">
      <span className="bg-surface-2 text-muted-foreground mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md">
        <FileQuestion className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-foreground truncate text-sm font-medium" title={file.name}>
          {file.name}
        </p>
        <p className="text-muted-foreground text-xs">
          {detection.label} · {formatBytes(file.size)}
        </p>
        {detection.extensionMismatch && (
          <p className="text-warning-foreground mt-1 flex items-center gap-1 text-xs">
            <AlertTriangle className="size-3" aria-hidden />
            La extensión «.{detection.extension}» no coincide con el contenido real.
          </p>
        )}
        {file.size === 0 && (
          <p className="text-warning-foreground mt-1 text-xs">El archivo está vacío.</p>
        )}
      </div>
      <Badge variant={detection.method === 'signature' ? 'primary' : 'neutral'} className="mt-0.5">
        {METHOD_LABEL[detection.method]}
      </Badge>
    </li>
  )
}

export function UniversalDrop() {
  const { items, status, rejected, addFiles, reset } = useUniversalDrop()
  const handOff = useFileHandoff((s) => s.handOff)
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const clipboardSupported = canReadClipboardImages()

  // Pegar archivos con Cmd/Ctrl+V cuando el foco no está en un campo editable.
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      if (isEditableTarget(event.target)) return
      const files = filesFromPasteEvent(event)
      if (files.length === 0) return
      event.preventDefault()
      void addFiles(files)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [addFiles])

  useEffect(() => {
    if (rejected.length > 0) toast.warning(rejected.join(' '))
  }, [rejected])

  const compatible = useMemo(() => compatibleWithAll(items), [items])
  const available = compatible.filter(isRunnable)
  const upcoming = compatible.filter((t) => !isRunnable(t))

  const pasteFromClipboard = async () => {
    try {
      const files = await readClipboardImages()
      if (files.length === 0) {
        toast.info('No hay imágenes en el portapapeles.')
        return
      }
      void addFiles(files)
    } catch {
      toast.error('El navegador no ha permitido leer el portapapeles.', {
        description: 'Prueba a pegar con Ctrl+V o ⌘V sobre la página.',
      })
    }
  }

  const openWith = (tool: ToolMeta) => {
    handOff(
      tool.id,
      items.map((i) => i.file),
    )
    navigate(`/tools/${tool.slug}`)
  }

  return (
    <section
      aria-labelledby="universal-drop-title"
      className="border-border bg-surface rounded-xl border p-1.5 shadow-sm"
      data-testid="universal-drop"
    >
      <div ref={containerRef}>
        <FileUploader
          onFiles={(files) => void addFiles(files)}
          className="border-border rounded-[10px]"
        >
          {status === 'ready' && items.length > 0 ? (
            <div className="p-4 text-left sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 id="universal-drop-title" className="text-foreground text-sm font-semibold">
                  {items.length === 1 ? 'Archivo analizado' : `${items.length} archivos analizados`}
                </h2>
                <Button variant="ghost" size="sm" onClick={reset}>
                  <RotateCcw aria-hidden />
                  Empezar de nuevo
                </Button>
              </div>
              <ul
                className="divide-border mt-1 max-h-48 divide-y overflow-y-auto"
                aria-label="Archivos detectados"
              >
                {items.map((item) => (
                  <FileRow key={item.id} item={item} />
                ))}
              </ul>

              <div className="border-border mt-4 space-y-3 border-t pt-4">
                <h3 className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                  ¿Qué quieres hacer?
                </h3>
                {available.length > 0 ? (
                  <ul className="space-y-2">
                    {available.map((tool) => (
                      <li key={tool.id}>
                        <button
                          type="button"
                          onClick={() => openWith(tool)}
                          className="border-border bg-surface hover:border-primary/50 hover:bg-primary-soft/40 flex w-full cursor-pointer items-center gap-3 rounded-lg border p-2.5 text-left transition-colors"
                        >
                          <ToolIcon tool={tool} size="sm" />
                          <span className="min-w-0 flex-1">
                            <span className="text-foreground block text-sm font-medium">
                              Abrir con {tool.name}
                            </span>
                            <span className="text-muted-foreground block truncate text-xs">
                              {tool.description}
                            </span>
                          </span>
                          <ArrowRight className="text-muted-foreground size-4" aria-hidden />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    Todavía no hay herramientas disponibles para este tipo de archivo.
                  </p>
                )}
                {upcoming.length > 0 && (
                  <details className="group rounded-lg">
                    <summary className="text-muted-foreground hover:text-foreground cursor-pointer list-none text-xs font-medium [&::-webkit-details-marker]:hidden">
                      <span className="underline-offset-2 group-open:underline">
                        Ver {upcoming.length} herramientas compatibles en desarrollo
                      </span>
                    </summary>
                    <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                      {upcoming.map((tool) => (
                        <li key={tool.id}>
                          <Link
                            to={`/tools/${tool.slug}`}
                            className="text-muted-foreground hover:bg-surface-2 hover:text-foreground flex items-center gap-2 rounded-md px-2 py-1.5 text-sm"
                          >
                            <ToolIcon tool={tool} size="sm" className="size-6 [&_svg]:size-3.5" />
                            <span className="flex-1 truncate">{tool.name}</span>
                            <StatusBadge status={tool.status} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 px-5 py-8 text-center sm:py-10">
              {status === 'analyzing' ? (
                <>
                  <Spinner className="text-primary size-7" label="Analizando archivos" />
                  <p className="text-muted-foreground text-sm">Analizando archivos…</p>
                </>
              ) : (
                <>
                  <span className="bg-primary-soft text-primary flex size-12 items-center justify-center rounded-xl">
                    <Sparkles className="size-6" aria-hidden />
                  </span>
                  <div className="space-y-1">
                    <h2
                      id="universal-drop-title"
                      className="text-foreground text-base font-semibold"
                    >
                      Suelta cualquier archivo
                    </h2>
                    <p className="text-muted-foreground text-sm">
                      Detectamos su formato real y te mostramos qué puedes hacer con él.
                    </p>
                  </div>
                  <ul
                    className="flex max-w-md flex-wrap justify-center gap-1.5"
                    aria-label="Tipos admitidos"
                  >
                    {ACCEPTED.map((t) => (
                      <li key={t}>
                        <Badge variant="outline">{t}</Badge>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button onClick={() => openFilePicker(containerRef.current)}>
                      <FolderOpen aria-hidden />
                      Elegir archivos
                    </Button>
                    {clipboardSupported && (
                      <Button variant="secondary" onClick={() => void pasteFromClipboard()}>
                        <ClipboardPaste aria-hidden />
                        Pegar imagen
                      </Button>
                    )}
                  </div>
                  <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                    <Lock className="size-3" aria-hidden />
                    Se analiza en tu navegador. Hasta {formatBytes(DEFAULT_MAX_FILE_SIZE)} por
                    archivo.
                  </p>
                </>
              )}
            </div>
          )}
        </FileUploader>
      </div>
    </section>
  )
}
