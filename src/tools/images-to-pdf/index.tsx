import { ArrowDown, ArrowUp, FileText, Trash2, X } from 'lucide-react'
import { PDFDocument } from 'pdf-lib'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { ProcessingStatus, type ProcessingState } from '@/components/files/ProcessingStatus'
import { RangeField, Segmented, SelectField } from '@/components/tool-kit/fields'
import { FieldRow, Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { detectFile } from '@/features/files/detect'
import { downloadBlob } from '@/lib/download'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { useObjectUrl } from '@/lib/useObjectUrl'
import { processImage, MAX_IMAGE_FILE } from '../_shared/image'
import { moveItem } from '../_shared/list'
import { layoutImage, PAGE_SIZES, type PageSizeId } from './layout'

interface Item {
  id: number
  file: File
}
let seq = 0

function Thumb({ file }: { file: File }) {
  const url = useObjectUrl(file)
  return (
    <span className="border-border bg-surface-2 flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border">
      {url && <img src={url} alt="" className="size-full object-cover" />}
    </span>
  )
}

export default function ImagesToPdf({ initialFiles, onRun }: ToolComponentProps) {
  const [items, setItems] = useState<Item[]>([])
  const [size, setSize] = useState<PageSizeId>('a4')
  const [orientation, setOrientation] = useState<'auto' | 'portrait' | 'landscape'>('auto')
  const [margin, setMargin] = useState(20)
  const [state, setState] = useState<ProcessingState>('idle')
  const [message, setMessage] = useState('')

  const add = useCallback((files: File[]) => {
    const ok = files.filter((f) => f.size <= MAX_IMAGE_FILE)
    if (ok.length < files.length)
      toast.warning('Algunas imágenes superan el tamaño máximo y se han omitido.')
    setItems((all) => [...all, ...ok.map((file) => ({ id: ++seq, file }))])
  }, [])
  useInitialFiles(initialFiles, add)

  const build = async () => {
    setState('processing')
    try {
      const doc = await PDFDocument.create()
      const mm = (v: number) => (v * 72) / 25.4
      for (const [n, it] of items.entries()) {
        setMessage(`Añadiendo imagen ${n + 1} de ${items.length}…`)
        const d = await detectFile(it.file)
        let bytes = new Uint8Array(await it.file.arrayBuffer())
        let kind: 'jpg' | 'png' = d.format === 'jpg' ? 'jpg' : 'png'
        // JPG y PNG se incrustan tal cual (sin recomprimir). El resto se convierte.
        if (d.format !== 'jpg' && d.format !== 'png') {
          const r = await processImage(it.file, { format: 'image/png' })
          bytes = new Uint8Array(await r.blob.arrayBuffer())
          kind = 'png'
        } else if (d.format === 'jpg') {
          // Aplicar la orientación EXIF: se reencoda solo si la foto viene girada.
          const r = await processImage(it.file, { format: 'image/jpeg', quality: 0.95 })
          const orig = await doc.embedJpg(bytes)
          if (orig.width !== r.width || orig.height !== r.height)
            bytes = new Uint8Array(await r.blob.arrayBuffer())
        }
        const img = kind === 'jpg' ? await doc.embedJpg(bytes) : await doc.embedPng(bytes)
        const l = layoutImage(img.width * 0.75, img.height * 0.75, size, orientation, mm(margin))
        const page = doc.addPage([l.pageW, l.pageH])
        page.drawImage(img, { x: l.x, y: l.y, width: l.w, height: l.h })
      }
      const pdf = await doc.save({ useObjectStreams: true })
      downloadBlob(new Blob([pdf as BlobPart], { type: 'application/pdf' }), 'imagenes.pdf')
      setState('success')
      setMessage(`PDF creado: ${items.length} páginas · ${formatBytes(pdf.length)}`)
      onRun()
    } catch (e) {
      setState('error')
      setMessage(e instanceof Error ? e.message : 'No se pudo crear el PDF')
    }
  }

  return (
    <ToolStack>
      <FileUploader
        onFiles={add}
        accept="image/*"
        title="Arrastra imágenes o haz clic para elegirlas"
        hint="JPG y PNG se incrustan sin recomprimir. WEBP, GIF y AVIF se convierten."
      />
      {items.length > 0 && (
        <>
          <Panel title="Página">
            <FieldRow>
              <SelectField
                label="Tamaño de página"
                value={size}
                onChange={(e) => setSize(e.target.value as PageSizeId)}
                options={Object.entries(PAGE_SIZES).map(([value, s]) => ({
                  value,
                  label: s.label,
                }))}
              />
              <RangeField
                label="Margen"
                value={margin}
                min={0}
                max={40}
                onChange={setMargin}
                format={(v) => `${v} mm`}
              />
            </FieldRow>
            {size !== 'fit' && (
              <Segmented
                label="Orientación"
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: 'auto', label: 'Automática' },
                  { value: 'portrait', label: 'Vertical' },
                  { value: 'landscape', label: 'Horizontal' },
                ]}
              />
            )}
          </Panel>
          <Panel
            title={`${items.length} imágenes (una por página)`}
            actions={
              <>
                <Button variant="ghost" size="sm" onClick={() => setItems([])}>
                  <Trash2 aria-hidden /> Vaciar
                </Button>
                <Button size="sm" onClick={() => void build()} disabled={state === 'processing'}>
                  <FileText aria-hidden /> Crear PDF
                </Button>
              </>
            }
            bodyClassName="p-0"
          >
            <ol className="divide-border divide-y">
              {items.map((it, i) => (
                <li
                  key={it.id}
                  className="flex items-center gap-3 px-4 py-2"
                  data-testid="img2pdf-item"
                >
                  <Thumb file={it.file} />
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {i + 1}. {it.file.name}
                  </span>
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
                </li>
              ))}
            </ol>
          </Panel>
        </>
      )}
      <ProcessingStatus state={state} message={message} />
    </ToolStack>
  )
}
