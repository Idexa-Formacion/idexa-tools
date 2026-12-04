import { Images } from 'lucide-react'
import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { ProcessingStatus, type ProcessingState } from '@/components/files/ProcessingStatus'
import { InputField, RangeField, Segmented } from '@/components/tool-kit/fields'
import { FieldRow, Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob, outputName } from '@/lib/download'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { parsePageList } from '../_shared/pdf'
import { PdfDrop } from '../_shared/PdfDrop'
import { canvasToBlob, renderPage } from '../_shared/pdfjs'
import { usePdfFile } from '../_shared/usePdfFile'
import { zipBlobs } from '../_shared/zip'

export default function PdfToImages({ initialFiles, onRun }: ToolComponentProps) {
  const { pdf, busy, open } = usePdfFile(true)
  useInitialFiles(initialFiles, open)
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png')
  const [dpi, setDpi] = useState(150)
  const [quality, setQuality] = useState(90)
  const [range, setRange] = useState('')
  const [state, setState] = useState<ProcessingState>('idle')
  const [message, setMessage] = useState('')

  const convert = async () => {
    if (!pdf?.view) return
    setState('processing')
    try {
      const pages = parsePageList(range, pdf.pageCount)
      const out: { name: string; blob: Blob }[] = []
      for (const [n, index] of pages.entries()) {
        setMessage(`Renderizando página ${index + 1} (${n + 1} de ${pages.length})…`)
        const page = await pdf.view.getPage(index + 1)
        const canvas = await renderPage(page, dpi / 72)
        out.push({
          name: outputName(
            pdf.file.name,
            `-p${String(index + 1).padStart(String(pdf.pageCount).length, '0')}`,
            format === 'image/png' ? 'png' : 'jpg',
          ),
          blob: await canvasToBlob(canvas, format, quality / 100),
        })
        canvas.width = canvas.height = 0
        page.cleanup()
      }
      if (out.length === 1 && out[0]) downloadBlob(out[0].blob, out[0].name)
      else downloadBlob(await zipBlobs(out), outputName(pdf.file.name, '-imagenes', 'zip'))
      setState('success')
      setMessage(
        `${out.length} imágenes generadas · ${formatBytes(out.reduce((n, o) => n + o.blob.size, 0))}`,
      )
      onRun()
    } catch (e) {
      setState('error')
      setMessage(e instanceof Error ? e.message : 'No se pudo convertir')
    }
  }

  return (
    <ToolStack>
      <PdfDrop onFiles={(f) => void open(f)} busy={busy} />
      {pdf && (
        <Panel title={`${pdf.file.name} · ${pdf.pageCount} páginas`}>
          <Segmented
            label="Formato"
            value={format}
            onChange={setFormat}
            options={[
              { value: 'image/png', label: 'PNG (nítido, texto)' },
              { value: 'image/jpeg', label: 'JPG (ligero, fotos)' },
            ]}
          />
          <FieldRow>
            <RangeField
              label="Resolución"
              value={dpi}
              min={72}
              max={300}
              step={6}
              onChange={setDpi}
              format={(v) => `${v} ppp`}
              hint="150 ppp para pantalla, 300 ppp para imprimir."
            />
            {format === 'image/jpeg' && (
              <RangeField
                label="Calidad JPG"
                value={quality}
                min={50}
                max={100}
                onChange={setQuality}
                format={(v) => `${v} %`}
              />
            )}
          </FieldRow>
          <InputField
            label="Páginas (vacío = todas)"
            mono
            value={range}
            onChange={(e) => setRange(e.target.value)}
            placeholder="1-3, 5"
            className="w-56"
          />
          <Button onClick={() => void convert()} disabled={state === 'processing'}>
            <Images aria-hidden /> Convertir a imágenes
          </Button>
          <ProcessingStatus state={state} message={message} />
        </Panel>
      )}
    </ToolStack>
  )
}
