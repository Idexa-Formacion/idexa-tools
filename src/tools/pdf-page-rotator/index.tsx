import { RotateCcw, RotateCw, Save } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { Button } from '@/components/ui/button'
import { downloadBlob, outputName } from '@/lib/download'
import { buildFromPages } from '../_shared/pdf'
import { PageTool } from '../_shared/PageTool'
import { PdfPageGrid, type GridPage } from '../_shared/PdfPageGrid'
import type { LoadedPdf } from '../_shared/usePdfFile'

function Rotator({
  pdf,
  onRun,
}: {
  pdf: LoadedPdf & { view: NonNullable<LoadedPdf['view']> }
  onRun: () => void
}) {
  const [pages, setPages] = useState<GridPage[]>(() =>
    Array.from({ length: pdf.pageCount }, (_, i) => ({ key: String(i), index: i, rotate: 0 })),
  )
  const rotateOne = (key: string) =>
    setPages((all) => all.map((p) => (p.key === key ? { ...p, rotate: (p.rotate + 90) % 360 } : p)))
  const rotateAll = (d: number) =>
    setPages((all) => all.map((p) => ({ ...p, rotate: (((p.rotate + d) % 360) + 360) % 360 })))
  const changed = pages.filter((p) => p.rotate).length
  const save = async () => {
    const bytes = await buildFromPages(pdf.doc, pages)
    downloadBlob(
      new Blob([bytes as BlobPart], { type: 'application/pdf' }),
      outputName(pdf.file.name, '-girado', 'pdf'),
    )
    toast.success('PDF guardado con las páginas giradas')
    onRun()
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => rotateAll(-90)}>
          <RotateCcw aria-hidden /> Girar todas a la izquierda
        </Button>
        <Button variant="secondary" onClick={() => rotateAll(90)}>
          <RotateCw aria-hidden /> Girar todas a la derecha
        </Button>
        <Button className="ml-auto" disabled={changed === 0} onClick={() => void save()}>
          <Save aria-hidden /> Guardar PDF
        </Button>
      </div>
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {changed
          ? `${changed} páginas giradas.`
          : 'Usa el botón de giro de cada página o los botones generales.'}{' '}
        El giro no recomprime el contenido.
      </p>
      <PdfPageGrid view={pdf.view} pages={pages} onRotate={rotateOne} />
    </>
  )
}

export default function PdfPageRotator({ initialFiles, onRun }: ToolComponentProps) {
  return (
    <PageTool initialFiles={initialFiles}>
      {(pdf) => <Rotator key={pdf.file.name + pdf.pageCount} pdf={pdf} onRun={onRun} />}
    </PageTool>
  )
}
