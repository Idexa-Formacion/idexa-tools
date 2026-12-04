import { Scissors } from 'lucide-react'
import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { ProcessingStatus, type ProcessingState } from '@/components/files/ProcessingStatus'
import { InputField, Segmented } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob, outputName } from '@/lib/download'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { buildFromPages, chunkPages, parseGroups } from '../_shared/pdf'
import { PdfDrop } from '../_shared/PdfDrop'
import { usePdfFile } from '../_shared/usePdfFile'
import { createZip } from '../_shared/zip'

type Mode = 'each' | 'every' | 'ranges'

export default function PdfSplitter({ initialFiles, onRun }: ToolComponentProps) {
  const { pdf, busy, open } = usePdfFile(false)
  useInitialFiles(initialFiles, open)
  const [mode, setMode] = useState<Mode>('each')
  const [every, setEvery] = useState(2)
  const [ranges, setRanges] = useState('1-2; 3-')
  const [state, setState] = useState<ProcessingState>('idle')
  const [message, setMessage] = useState('')

  const groups = (): number[][] => {
    if (!pdf) return []
    if (mode === 'each') return chunkPages(pdf.pageCount, 1)
    if (mode === 'every') return chunkPages(pdf.pageCount, Math.max(1, Math.floor(every)))
    return parseGroups(ranges, pdf.pageCount)
  }

  const split = async () => {
    if (!pdf) return
    setState('processing')
    setMessage('Dividiendo…')
    try {
      const g = groups()
      if (g.length === 0) throw new Error('Indica al menos un rango de páginas.')
      const files = []
      for (const pages of g) {
        const bytes = await buildFromPages(
          pdf.doc,
          pages.map((index) => ({ index, rotate: 0 })),
        )
        const label =
          pages.length === 1
            ? `p${(pages[0] ?? 0) + 1}`
            : `p${(pages[0] ?? 0) + 1}-${(pages.at(-1) ?? 0) + 1}`
        files.push({ name: outputName(pdf.file.name, `-${label}`, 'pdf'), data: bytes })
      }
      if (files.length === 1 && files[0])
        downloadBlob(
          new Blob([files[0].data as BlobPart], { type: 'application/pdf' }),
          files[0].name,
        )
      else
        downloadBlob(
          new Blob([(await createZip(files, 0)) as BlobPart], { type: 'application/zip' }),
          outputName(pdf.file.name, '-dividido', 'zip'),
        )
      setState('success')
      setMessage(
        `${files.length} ${files.length === 1 ? 'documento creado' : 'documentos creados (descargados en un ZIP)'}.`,
      )
      onRun()
    } catch (e) {
      setState('error')
      setMessage(e instanceof Error ? e.message : 'No se pudo dividir')
    }
  }

  return (
    <ToolStack>
      <PdfDrop onFiles={(f) => void open(f)} busy={busy} />
      {pdf && (
        <Panel title={`${pdf.file.name} · ${pdf.pageCount} páginas`}>
          <Segmented
            label="Cómo dividir"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'each', label: 'Una página por archivo' },
              { value: 'every', label: 'Cada N páginas' },
              { value: 'ranges', label: 'Rangos personalizados' },
            ]}
          />
          {mode === 'every' && (
            <InputField
              label="Páginas por archivo"
              type="number"
              min={1}
              max={pdf.pageCount}
              value={every}
              onChange={(e) => setEvery(Number(e.target.value))}
              className="w-44"
            />
          )}
          {mode === 'ranges' && (
            <InputField
              label="Rangos (separados por punto y coma)"
              mono
              value={ranges}
              onChange={(e) => setRanges(e.target.value)}
              hint="Cada grupo es un archivo. Ejemplo: 1-3; 4-6; 7-"
            />
          )}
          <Button onClick={() => void split()} disabled={state === 'processing'}>
            <Scissors aria-hidden /> Dividir PDF
          </Button>
          <ProcessingStatus state={state} message={message} />
        </Panel>
      )}
    </ToolStack>
  )
}
