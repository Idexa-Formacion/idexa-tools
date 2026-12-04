import type { PDFDocument } from 'pdf-lib'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { readPdfFile } from './pdf'
import { openPdfjs } from './pdfjs'

export interface LoadedPdf {
  file: File
  bytes: Uint8Array
  doc: PDFDocument
  pageCount: number
  /** Documento PDF.js para miniaturas (solo si se pidió). */
  view: PDFDocumentProxy | null
}

/** Abre un PDF con pdf-lib y, opcionalmente, con PDF.js para mostrar miniaturas. */
export function usePdfFile(withView: boolean) {
  const [pdf, setPdf] = useState<LoadedPdf | null>(null)
  const [busy, setBusy] = useState(false)

  const open = useCallback(
    async (files: File[]) => {
      const file = files[0]
      if (!file) return
      setBusy(true)
      try {
        const { bytes, doc } = await readPdfFile(file)
        const view = withView ? await openPdfjs(bytes) : null
        setPdf((old) => {
          void old?.view?.loadingTask.destroy()
          return { file, bytes, doc, pageCount: doc.getPageCount(), view }
        })
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'No se pudo abrir el PDF')
      } finally {
        setBusy(false)
      }
    },
    [withView],
  )

  useEffect(() => () => void pdf?.view?.loadingTask.destroy(), [pdf])
  const reset = useCallback(() => setPdf(null), [])
  return { pdf, busy, open, reset }
}
