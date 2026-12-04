import { FileOutput } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField } from '@/components/tool-kit/fields'
import { Button } from '@/components/ui/button'
import { downloadBlob, outputName } from '@/lib/download'
import { buildFromPages, parsePageList } from '../_shared/pdf'
import { PageTool } from '../_shared/PageTool'
import { PdfPageGrid } from '../_shared/PdfPageGrid'
import type { LoadedPdf } from '../_shared/usePdfFile'

function Extractor({
  pdf,
  onRun,
}: {
  pdf: LoadedPdf & { view: NonNullable<LoadedPdf['view']> }
  onRun: () => void
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [range, setRange] = useState('')
  const pages = useMemo(
    () =>
      Array.from({ length: pdf.pageCount }, (_, i) => ({ key: String(i), index: i, rotate: 0 })),
    [pdf.pageCount],
  )
  const toggle = (k: string) =>
    setSelected((s) => {
      const n = new Set(s)
      if (n.has(k)) n.delete(k)
      else n.add(k)
      return n
    })
  const applyRange = () => {
    try {
      setSelected(new Set(parsePageList(range, pdf.pageCount).map(String)))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Rango no válido')
    }
  }
  const extract = async () => {
    const list = [...selected].map(Number).sort((a, b) => a - b)
    const bytes = await buildFromPages(
      pdf.doc,
      list.map((index) => ({ index, rotate: 0 })),
    )
    downloadBlob(
      new Blob([bytes as BlobPart], { type: 'application/pdf' }),
      outputName(pdf.file.name, '-extracto', 'pdf'),
    )
    toast.success(`PDF creado con ${list.length} páginas`)
    onRun()
  }
  return (
    <>
      <div className="flex flex-wrap items-end gap-2">
        <InputField
          label="Seleccionar por rango"
          mono
          value={range}
          onChange={(e) => setRange(e.target.value)}
          placeholder="1-3, 7, 10-"
          className="w-56"
        />
        <Button variant="secondary" onClick={applyRange}>
          Aplicar
        </Button>
        <Button variant="ghost" onClick={() => setSelected(new Set(pages.map((p) => p.key)))}>
          Todas
        </Button>
        <Button variant="ghost" onClick={() => setSelected(new Set())}>
          Ninguna
        </Button>
        <Button className="ml-auto" disabled={selected.size === 0} onClick={() => void extract()}>
          <FileOutput aria-hidden /> Extraer {selected.size} páginas
        </Button>
      </div>
      <p className="text-muted-foreground text-sm" aria-live="polite">
        Pulsa las miniaturas para seleccionar páginas ({selected.size} seleccionadas).
      </p>
      <PdfPageGrid view={pdf.view} pages={pages} selected={selected} onToggle={toggle} />
    </>
  )
}

export default function PdfPageExtractor({ initialFiles, onRun }: ToolComponentProps) {
  return (
    <PageTool initialFiles={initialFiles}>
      {(pdf) => <Extractor key={pdf.file.name + pdf.pageCount} pdf={pdf} onRun={onRun} />}
    </PageTool>
  )
}
