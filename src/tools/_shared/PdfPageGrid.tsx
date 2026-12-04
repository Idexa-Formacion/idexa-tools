import type { PDFDocumentProxy } from 'pdfjs-dist'
import { ArrowLeft, ArrowRight, Check, GripVertical, RotateCw, Trash2 } from 'lucide-react'
import { memo, useEffect, useRef, useState, type DragEvent } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { startRender } from './pdfjs'

export interface GridPage {
  key: string
  index: number
  rotate: number
}

interface Props {
  view: PDFDocumentProxy
  pages: GridPage[]
  selected?: Set<string>
  onToggle?: (key: string) => void
  onRotate?: (key: string) => void
  onMove?: (from: number, to: number) => void
  onRemove?: (key: string) => void
}

const Thumb = memo(function Thumb({
  view,
  index,
  rotate,
}: {
  view: PDFDocumentProxy
  index: number
  rotate: number
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const el = ref.current
    if (!el || visible) return
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setVisible(true), {
      rootMargin: '300px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [visible])
  useEffect(() => {
    if (!visible || !ref.current) return
    let cancelled = false
    let cancelRender: () => void = () => undefined
    void view.getPage(index + 1).then((page) => {
      if (cancelled || !ref.current) return
      const base = page.getViewport({ scale: 1 })
      const r = startRender(page, 180 / Math.max(base.width, base.height), rotate, ref.current)
      cancelRender = r.cancel
      return r.promise
    })
    return () => {
      cancelled = true
      cancelRender()
    }
  }, [visible, view, index, rotate])
  return <canvas ref={ref} className="mx-auto max-h-44 max-w-full bg-white shadow-sm" aria-hidden />
})

export function PdfPageGrid({
  view,
  pages,
  selected,
  onToggle,
  onRotate,
  onMove,
  onRemove,
}: Props) {
  const [dragFrom, setDragFrom] = useState<number | null>(null)
  const [dragOver, setDragOver] = useState<number | null>(null)
  const drop = (to: number) => (e: DragEvent) => {
    e.preventDefault()
    if (dragFrom !== null && dragFrom !== to) onMove?.(dragFrom, to)
    setDragFrom(null)
    setDragOver(null)
  }
  return (
    <ol
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
      aria-label="Páginas del documento"
    >
      {pages.map((p, i) => {
        const isSel = selected?.has(p.key) ?? false
        return (
          <li
            key={p.key}
            draggable={!!onMove}
            onDragStart={() => setDragFrom(i)}
            onDragOver={(e) => {
              if (onMove) {
                e.preventDefault()
                setDragOver(i)
              }
            }}
            onDragEnd={() => {
              setDragFrom(null)
              setDragOver(null)
            }}
            onDrop={drop(i)}
            data-testid="pdf-page"
            data-page={p.index + 1}
            className={cn(
              'group bg-surface relative flex flex-col gap-2 rounded-lg border p-2 transition-colors',
              isSel ? 'border-primary ring-primary/30 ring-2' : 'border-border',
              dragOver === i && dragFrom !== i && 'border-primary border-dashed',
              onMove && 'cursor-grab active:cursor-grabbing',
            )}
          >
            {onToggle ? (
              <button
                type="button"
                onClick={() => onToggle(p.key)}
                aria-pressed={isSel}
                aria-label={`Página ${p.index + 1}${isSel ? ', seleccionada' : ''}`}
                className="bg-surface-2/60 cursor-pointer rounded-md p-2"
              >
                <Thumb view={view} index={p.index} rotate={p.rotate} />
              </button>
            ) : (
              <div className="bg-surface-2/60 rounded-md p-2">
                <Thumb view={view} index={p.index} rotate={p.rotate} />
              </div>
            )}
            {isSel && (
              <span className="bg-primary text-primary-foreground absolute top-3 right-3 flex size-5 items-center justify-center rounded-full">
                <Check className="size-3" aria-hidden />
              </span>
            )}
            <div className="flex items-center justify-between gap-1">
              <span className="text-muted-foreground flex items-center gap-1 text-xs">
                {onMove && <GripVertical className="size-3.5" aria-hidden />}
                {onMove ? `${i + 1} · ` : ''}p. {p.index + 1}
                {p.rotate ? ` · ${p.rotate}°` : ''}
              </span>
              <span className="flex">
                {onMove && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="size-7"
                      aria-label={`Mover página ${p.index + 1} antes`}
                      disabled={i === 0}
                      onClick={() => onMove(i, i - 1)}
                    >
                      <ArrowLeft aria-hidden />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="size-7"
                      aria-label={`Mover página ${p.index + 1} después`}
                      disabled={i === pages.length - 1}
                      onClick={() => onMove(i, i + 1)}
                    >
                      <ArrowRight aria-hidden />
                    </Button>
                  </>
                )}
                {onRotate && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="size-7"
                    aria-label={`Girar página ${p.index + 1}`}
                    onClick={() => onRotate(p.key)}
                  >
                    <RotateCw aria-hidden />
                  </Button>
                )}
                {onRemove && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="size-7"
                    aria-label={`Eliminar página ${p.index + 1}`}
                    onClick={() => onRemove(p.key)}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                )}
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
