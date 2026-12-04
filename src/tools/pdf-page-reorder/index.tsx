import { ArrowDownUp, RotateCcw, Save } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { Button } from '@/components/ui/button'
import { downloadBlob, outputName } from '@/lib/download'
import { moveItem } from '../_shared/list'
import { buildFromPages } from '../_shared/pdf'
import { PageTool } from '../_shared/PageTool'
import { PdfPageGrid, type GridPage } from '../_shared/PdfPageGrid'
import type { LoadedPdf } from '../_shared/usePdfFile'

function Reorder({
  pdf,
  onRun,
}: {
  pdf: LoadedPdf & { view: NonNullable<LoadedPdf['view']> }
  onRun: () => void
}) {
  const initial = () =>
    Array.from({ length: pdf.pageCount }, (_, i) => ({ key: String(i), index: i, rotate: 0 }))
  const [pages, setPages] = useState<GridPage[]>(initial)
  const save = async () => {
    if (pages.length === 0) return toast.error('El documento no puede quedarse sin páginas')
    const bytes = await buildFromPages(pdf.doc, pages)
    downloadBlob(
      new Blob([bytes as BlobPart], { type: 'application/pdf' }),
      outputName(pdf.file.name, '-reordenado', 'pdf'),
    )
    toast.success(`PDF guardado con ${pages.length} páginas`)
    onRun()
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => setPages((p) => [...p].reverse())}>
          <ArrowDownUp aria-hidden /> Invertir orden
        </Button>
        <Button variant="ghost" onClick={() => setPages(initial())}>
          <RotateCcw aria-hidden /> Restablecer
        </Button>
        <Button className="ml-auto" onClick={() => void save()}>
          <Save aria-hidden /> Guardar PDF
        </Button>
      </div>
      <p className="text-muted-foreground text-sm">
        Arrastra las miniaturas o usa las flechas para cambiar el orden. También puedes eliminar
        páginas.
      </p>
      <PdfPageGrid
        view={pdf.view}
        pages={pages}
        onMove={(from, to) => setPages((p) => moveItem(p, from, to))}
        onRemove={(key) => setPages((p) => p.filter((x) => x.key !== key))}
      />
    </>
  )
}

export default function PdfPageReorder({ initialFiles, onRun }: ToolComponentProps) {
  return (
    <PageTool initialFiles={initialFiles}>
      {(pdf) => <Reorder key={pdf.file.name + pdf.pageCount} pdf={pdf} onRun={onRun} />}
    </PageTool>
  )
}
