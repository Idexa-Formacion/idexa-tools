import type { ReactNode } from 'react'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { PdfDrop } from './PdfDrop'
import { usePdfFile, type LoadedPdf } from './usePdfFile'

/** Estructura común de las herramientas que trabajan página a página con miniaturas. */
export function PageTool({
  initialFiles,
  children,
}: {
  initialFiles: File[]
  children: (
    pdf: LoadedPdf & { view: NonNullable<LoadedPdf['view']> },
    reset: () => void,
  ) => ReactNode
}) {
  const { pdf, busy, open, reset } = usePdfFile(true)
  useInitialFiles(initialFiles, open)
  if (!pdf || !pdf.view)
    return (
      <ToolStack>
        <PdfDrop onFiles={(f) => void open(f)} busy={busy} />
      </ToolStack>
    )
  return (
    <ToolStack>
      <Panel
        title={`${pdf.file.name} · ${pdf.pageCount} páginas`}
        actions={
          <Button variant="ghost" size="sm" onClick={reset}>
            Abrir otro PDF
          </Button>
        }
      >
        {children(pdf as LoadedPdf & { view: NonNullable<LoadedPdf['view']> }, reset)}
      </Panel>
    </ToolStack>
  )
}
