import { FileMinus } from 'lucide-react'
import { PDFDocument } from 'pdf-lib'
import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { ProcessingStatus, type ProcessingState } from '@/components/files/ProcessingStatus'
import { RangeField, Segmented } from '@/components/tool-kit/fields'
import { FieldRow, Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob, outputName } from '@/lib/download'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { loadPdf, optimizeLossless } from '../_shared/pdf'
import { PdfDrop } from '../_shared/PdfDrop'
import { canvasToBlob, renderPage } from '../_shared/pdfjs'
import { usePdfFile } from '../_shared/usePdfFile'

type Mode = 'lossless' | 'raster'

export default function PdfCompressor({ initialFiles, onRun }: ToolComponentProps) {
  const { pdf, busy, open } = usePdfFile(true)
  useInitialFiles(initialFiles, open)
  const [mode, setMode] = useState<Mode>('lossless')
  const [dpi, setDpi] = useState(110)
  const [quality, setQuality] = useState(70)
  const [state, setState] = useState<ProcessingState>('idle')
  const [message, setMessage] = useState('')

  const compress = async () => {
    if (!pdf) return
    setState('processing')
    try {
      let bytes: Uint8Array
      if (mode === 'lossless') {
        setMessage('Reorganizando la estructura del PDF…')
        bytes = await optimizeLossless(await loadPdf(pdf.bytes))
      } else {
        if (!pdf.view) throw new Error('No se pudo preparar el renderizado')
        const out = await PDFDocument.create()
        for (let i = 0; i < pdf.pageCount; i++) {
          setMessage(`Recomprimiendo página ${i + 1} de ${pdf.pageCount}…`)
          const page = await pdf.view.getPage(i + 1)
          const base = page.getViewport({ scale: 1 })
          const canvas = await renderPage(page, dpi / 72)
          const jpg = await out.embedJpg(
            new Uint8Array(
              await (await canvasToBlob(canvas, 'image/jpeg', quality / 100)).arrayBuffer(),
            ),
          )
          const p = out.addPage([base.width, base.height])
          p.drawImage(jpg, { x: 0, y: 0, width: base.width, height: base.height })
          canvas.width = canvas.height = 0
          page.cleanup()
        }
        bytes = await out.save({ useObjectStreams: true })
      }
      const saved = 1 - bytes.length / pdf.file.size
      if (bytes.length >= pdf.file.size) {
        setState('success')
        setMessage(
          `El PDF ya estaba optimizado: el resultado (${formatBytes(bytes.length)}) no es más pequeño que el original (${formatBytes(pdf.file.size)}). No se ha descargado nada.${mode === 'lossless' ? ' Prueba el modo de compresión fuerte.' : ''}`,
        )
        onRun()
        return
      }
      downloadBlob(
        new Blob([bytes as BlobPart], { type: 'application/pdf' }),
        outputName(pdf.file.name, '-comprimido', 'pdf'),
      )
      setState('success')
      setMessage(
        `${formatBytes(pdf.file.size)} → ${formatBytes(bytes.length)} (−${Math.round(saved * 100)} %)`,
      )
      onRun()
    } catch (e) {
      setState('error')
      setMessage(e instanceof Error ? e.message : 'No se pudo comprimir')
    }
  }

  return (
    <ToolStack>
      <PdfDrop onFiles={(f) => void open(f)} busy={busy} />
      {pdf && (
        <Panel
          title={`${pdf.file.name} · ${pdf.pageCount} páginas · ${formatBytes(pdf.file.size)}`}
        >
          <Segmented
            label="Modo"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'lossless', label: 'Sin pérdida' },
              { value: 'raster', label: 'Compresión fuerte' },
            ]}
          />
          {mode === 'lossless' ? (
            <p className="text-muted-foreground text-sm">
              Reorganiza el archivo (flujos de objetos) y elimina metadatos. Mantiene texto, enlaces
              y calidad. El ahorro suele ser moderado.
            </p>
          ) : (
            <>
              <p className="bg-warning-soft text-warning-foreground rounded-md p-3 text-sm">
                Convierte cada página en una imagen JPG. Reduce mucho el tamaño de documentos
                escaneados o con fotos, pero <strong>el texto deja de ser seleccionable</strong> y
                se pierden enlaces y formularios.
              </p>
              <FieldRow>
                <RangeField
                  label="Resolución"
                  value={dpi}
                  min={72}
                  max={200}
                  step={2}
                  onChange={setDpi}
                  format={(v) => `${v} ppp`}
                />
                <RangeField
                  label="Calidad"
                  value={quality}
                  min={30}
                  max={90}
                  onChange={setQuality}
                  format={(v) => `${v} %`}
                />
              </FieldRow>
            </>
          )}
          <Button onClick={() => void compress()} disabled={state === 'processing'}>
            <FileMinus aria-hidden /> Comprimir PDF
          </Button>
          <ProcessingStatus state={state} message={message} />
        </Panel>
      )}
    </ToolStack>
  )
}
