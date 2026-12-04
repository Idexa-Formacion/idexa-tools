import { ArrowDown, ArrowUp, Combine, FileText, Trash2, X } from 'lucide-react'
import type { PDFDocument } from 'pdf-lib'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { ProcessingStatus, type ProcessingState } from '@/components/files/ProcessingStatus'
import { InputField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/lib/download'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { moveItem } from '../_shared/list'
import { mergePdfs, parsePageList, readPdfFile } from '../_shared/pdf'
import { PdfDrop } from '../_shared/PdfDrop'

interface Item {
  id: number
  file: File
  doc: PDFDocument
  pages: number
  range: string
}
let seq = 0

export default function PdfMerger({ initialFiles, onRun }: ToolComponentProps) {
  const [items, setItems] = useState<Item[]>([])
  const [busy, setBusy] = useState(false)
  const [state, setState] = useState<ProcessingState>('idle')
  const [message, setMessage] = useState('')

  const add = useCallback(async (files: File[]) => {
    setBusy(true)
    for (const file of files) {
      try {
        const { doc } = await readPdfFile(file)
        setItems((all) => [...all, { id: ++seq, file, doc, pages: doc.getPageCount(), range: '' }])
      } catch (e) {
        toast.error(`${file.name}: ${e instanceof Error ? e.message : 'no se pudo abrir'}`)
      }
    }
    setBusy(false)
    setState('idle')
  }, [])
  useInitialFiles(initialFiles, add)

  const merge = async () => {
    setState('processing')
    setMessage('Uniendo documentos…')
    try {
      const parts = items.map((it) => ({ doc: it.doc, pages: parsePageList(it.range, it.pages) }))
      const bytes = await mergePdfs(parts)
      downloadBlob(
        new Blob([bytes as BlobPart], { type: 'application/pdf' }),
        'documento-unido.pdf',
      )
      const total = parts.reduce((n, p) => n + p.pages.length, 0)
      setState('success')
      setMessage(`PDF unido: ${total} páginas · ${formatBytes(bytes.length)}`)
      onRun()
    } catch (e) {
      setState('error')
      setMessage(e instanceof Error ? e.message : 'No se pudo unir')
    }
  }

  return (
    <ToolStack>
      <PdfDrop onFiles={(f) => void add(f)} busy={busy} multiple />
      {items.length > 0 && (
        <Panel
          title={`${items.length} documentos · ${items.reduce((n, i) => n + i.pages, 0)} páginas`}
          actions={
            <>
              <Button variant="ghost" size="sm" onClick={() => setItems([])}>
                <Trash2 aria-hidden /> Vaciar
              </Button>
              <Button
                size="sm"
                onClick={() => void merge()}
                disabled={items.length < 1 || state === 'processing'}
              >
                <Combine aria-hidden /> Unir PDF
              </Button>
            </>
          }
          bodyClassName="p-0"
        >
          <ol className="divide-border divide-y">
            {items.map((it, i) => (
              <li
                key={it.id}
                className="flex flex-wrap items-center gap-3 px-4 py-3"
                data-testid="merge-item"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#fde8ec] text-[#a3213a] dark:bg-[#3a1820] dark:text-[#f59aab]">
                  <FileText className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate text-sm font-medium">
                    {i + 1}. {it.file.name}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {it.pages} páginas · {formatBytes(it.file.size)}
                  </p>
                </div>
                <InputField
                  label={`Páginas de ${it.file.name}`}
                  srOnlyLabel
                  value={it.range}
                  placeholder="Todas (p. ej. 1-3, 5)"
                  onChange={(e) =>
                    setItems((all) =>
                      all.map((x) => (x.id === it.id ? { ...x, range: e.target.value } : x)),
                    )
                  }
                  className="w-44"
                />
                <div className="flex">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Subir ${it.file.name}`}
                    disabled={i === 0}
                    onClick={() => setItems((a) => moveItem(a, i, i - 1))}
                  >
                    <ArrowUp aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Bajar ${it.file.name}`}
                    disabled={i === items.length - 1}
                    onClick={() => setItems((a) => moveItem(a, i, i + 1))}
                  >
                    <ArrowDown aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Quitar ${it.file.name}`}
                    onClick={() => setItems((a) => a.filter((x) => x.id !== it.id))}
                  >
                    <X aria-hidden />
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      )}
      <ProcessingStatus state={state} message={message} />
      {items.length > 0 && (
        <p className="text-muted-foreground text-xs">
          Las páginas se copian sin recomprimir: la calidad, el texto seleccionable y los enlaces se
          mantienen.
        </p>
      )}
    </ToolStack>
  )
}
