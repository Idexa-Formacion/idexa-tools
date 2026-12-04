import type { PDFDocumentProxy } from 'pdfjs-dist'
import { ChevronLeft, ChevronRight, Maximize, ZoomIn, ZoomOut } from 'lucide-react'
import { memo, useEffect, useRef, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { PdfDrop } from '../_shared/PdfDrop'
import { startRender } from '../_shared/pdfjs'
import { usePdfFile } from '../_shared/usePdfFile'

const PageCanvas = memo(function PageCanvas({
  view,
  index,
  zoom,
  onVisible,
}: {
  view: PDFDocumentProxy
  index: number
  zoom: number
  onVisible: (i: number) => void
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [near, setNear] = useState(index < 2)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  useEffect(() => {
    void view.getPage(index + 1).then((p) => {
      const v = p.getViewport({ scale: 1 })
      setSize({ w: v.width, h: v.height })
    })
  }, [view, index])
  useEffect(() => {
    const el = wrap.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setNear(true)
        if (e && e.intersectionRatio > 0.5) onVisible(index)
      },
      { rootMargin: '600px 0px', threshold: [0, 0.5] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [index, onVisible])
  useEffect(() => {
    if (!near || !canvas.current) return
    let cancelled = false
    let cancelRender: () => void = () => undefined
    void view.getPage(index + 1).then((p) => {
      if (cancelled || !canvas.current) return
      const r = startRender(p, zoom * (window.devicePixelRatio || 1), 0, canvas.current)
      cancelRender = r.cancel
      return r.promise
    })
    return () => {
      cancelled = true
      cancelRender()
    }
  }, [near, view, index, zoom])
  return (
    <div
      ref={wrap}
      id={`pdf-page-${index + 1}`}
      className="mx-auto bg-white shadow-md"
      style={
        size
          ? { width: size.w * zoom, height: size.h * zoom }
          : { width: 595 * zoom, height: 842 * zoom }
      }
      data-testid="viewer-page"
    >
      <canvas ref={canvas} className="size-full" aria-label={`Página ${index + 1}`} role="img" />
    </div>
  )
})

export default function PdfViewer({ initialFiles, onRun }: ToolComponentProps) {
  const { pdf, busy, open, reset } = usePdfFile(true)
  useInitialFiles(initialFiles, open)
  useRecordOnce(onRun, pdf !== null)
  const [zoom, setZoom] = useState(1)
  const [current, setCurrent] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)
  /** Zoom que hace caber la primera página en el ancho disponible (máx. 100 %). */
  const fitWidth = async () => {
    const view = pdf?.view
    const box = scroller.current
    if (!view || !box) return
    const page = await view.getPage(1)
    const w = page.getViewport({ scale: 1 }).width
    setZoom(Math.min(1, Math.max(0.3, Math.floor(((box.clientWidth - 32) / w) * 100) / 100)))
  }
  const fitted = useRef<unknown>(null)
  useEffect(() => {
    if (pdf?.view && fitted.current !== pdf.view) {
      fitted.current = pdf.view
      void fitWidth()
    }
  })
  const goTo = (i: number) =>
    document
      .getElementById(`pdf-page-${i + 1}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  if (!pdf?.view)
    return (
      <ToolStack>
        <PdfDrop onFiles={(f) => void open(f)} busy={busy} />
      </ToolStack>
    )

  return (
    <Panel
      title={pdf.file.name}
      actions={
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Página anterior"
            disabled={current === 0}
            onClick={() => goTo(current - 1)}
          >
            <ChevronLeft aria-hidden />
          </Button>
          <span
            className="text-muted-foreground text-xs tabular-nums"
            aria-live="polite"
            data-testid="viewer-position"
          >
            {current + 1} / {pdf.pageCount}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Página siguiente"
            disabled={current >= pdf.pageCount - 1}
            onClick={() => goTo(current + 1)}
          >
            <ChevronRight aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Alejar"
            onClick={() => setZoom((z) => Math.max(0.4, Math.round((z - 0.2) * 100) / 100))}
          >
            <ZoomOut aria-hidden />
          </Button>
          <span className="text-muted-foreground w-12 text-center text-xs tabular-nums">
            {Math.round(zoom * 100)} %
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Acercar"
            onClick={() => setZoom((z) => Math.min(3, Math.round((z + 0.2) * 100) / 100))}
          >
            <ZoomIn aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Ajustar al ancho"
            onClick={() => void fitWidth()}
          >
            <Maximize aria-hidden />
          </Button>
          <Button variant="ghost" size="sm" onClick={reset}>
            Cerrar
          </Button>
        </>
      }
      bodyClassName="p-0"
    >
      {/* Región desplazable enfocable para poder moverse con el teclado (WCAG 2.1.1). */}
      <div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label={`Documento ${pdf.file.name}`}
        className="bg-surface-2/50 max-h-[80vh] space-y-4 overflow-auto p-4"
      >
        {Array.from({ length: pdf.pageCount }, (_, i) => (
          <PageCanvas
            key={i}
            view={pdf.view as PDFDocumentProxy}
            index={i}
            zoom={zoom}
            onVisible={setCurrent}
          />
        ))}
      </div>
    </Panel>
  )
}
