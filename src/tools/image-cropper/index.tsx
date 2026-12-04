import { Crop, Download, RotateCcw } from 'lucide-react'
import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { InputField, Segmented, SelectField } from '@/components/tool-kit/fields'
import { Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob, outputName } from '@/lib/download'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { useObjectUrl } from '@/lib/useObjectUrl'
import { decodeImage, FORMAT_EXT, processImage, sameFormatAs } from '../_shared/image'
import type { OutputType, Rect } from '../_shared/image-pipeline'
import { centeredRect, clampRect, resizeFrom, type Handle } from './crop'

const RATIOS: { value: string; label: string; ratio: number | null }[] = [
  { value: 'free', label: 'Libre', ratio: null },
  { value: '1:1', label: '1:1', ratio: 1 },
  { value: '4:3', label: '4:3', ratio: 4 / 3 },
  { value: '3:2', label: '3:2', ratio: 3 / 2 },
  { value: '16:9', label: '16:9', ratio: 16 / 9 },
  { value: '9:16', label: '9:16', ratio: 9 / 16 },
  { value: '4:5', label: '4:5', ratio: 4 / 5 },
]

export default function ImageCropper({ initialFiles, onRun }: ToolComponentProps) {
  const [file, setFile] = useState<File | null>(null)
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null)
  const [rect, setRect] = useState<Rect>({ x: 0, y: 0, width: 0, height: 0 })
  const [ratioId, setRatioId] = useState('free')
  const [format, setFormat] = useState<OutputType | 'same'>('same')
  const [busy, setBusy] = useState(false)
  const url = useObjectUrl(file)
  const boxRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{
    mode: 'move' | Handle
    startX: number
    startY: number
    start: Rect
    scale: number
  } | null>(null)
  const ratio = RATIOS.find((r) => r.value === ratioId)?.ratio ?? null

  const load = useCallback(async (files: File[]) => {
    const f = files[0]
    if (!f) return
    try {
      const img = await decodeImage(f)
      img.close()
      setFile(f)
      setDims({ w: img.width, h: img.height })
      setRect(centeredRect(img.width, img.height, null))
      setRatioId('free')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo abrir la imagen')
    }
  }, [])
  useInitialFiles(initialFiles, load)

  const changeRatio = (id: string) => {
    setRatioId(id)
    if (dims)
      setRect(centeredRect(dims.w, dims.h, RATIOS.find((r) => r.value === id)?.ratio ?? null))
  }
  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    const mode = (e.currentTarget.dataset.mode ?? 'move') as 'move' | Handle
    if (!dims || !boxRef.current) return
    e.preventDefault()
    e.stopPropagation()
    ;(e.target as Element).setPointerCapture(e.pointerId)
    drag.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      start: rect,
      scale: dims.w / boxRef.current.clientWidth,
    }
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d || !dims) return
    const dx = (e.clientX - d.startX) * d.scale
    const dy = (e.clientY - d.startY) * d.scale
    setRect(
      d.mode === 'move'
        ? clampRect({ ...d.start, x: d.start.x + dx, y: d.start.y + dy }, dims.w, dims.h)
        : resizeFrom(d.start, d.mode, dx, dy, ratio, dims.w, dims.h),
    )
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (!dims) return
    const step = e.shiftKey ? 10 : 1
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const m = moves[e.key]
    if (!m) return
    e.preventDefault()
    setRect((r) => clampRect({ ...r, x: r.x + m[0], y: r.y + m[1] }, dims.w, dims.h))
  }

  const crop = async () => {
    if (!file) return
    setBusy(true)
    try {
      const fmt = format === 'same' ? sameFormatAs(file) : format
      const r = await processImage(file, { format: fmt, quality: 0.92, crop: rect })
      downloadBlob(r.blob, outputName(file.name, '-recortada', FORMAT_EXT[fmt]))
      toast.success(`Imagen recortada: ${r.width}×${r.height} px · ${formatBytes(r.blob.size)}`)
      onRun()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo recortar')
    } finally {
      setBusy(false)
    }
  }

  if (!file || !dims || !url) {
    return (
      <FileUploader
        onFiles={(f) => void load(f)}
        multiple={false}
        accept="image/*"
        title="Arrastra una imagen o haz clic para elegirla"
      />
    )
  }

  const pct = (v: number, total: number) => `${(v / total) * 100}%`
  const setNum = (k: keyof Rect, v: number) =>
    setRect((r) => clampRect({ ...r, [k]: v }, dims.w, dims.h))

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <Panel bodyClassName="flex items-center justify-center bg-surface-2/40 p-4">
        <div
          ref={boxRef}
          className="relative max-h-[65vh] touch-none select-none"
          style={{
            aspectRatio: `${dims.w} / ${dims.h}`,
            width: `min(100%, calc(65vh * ${dims.w / dims.h}))`,
          }}
          onPointerMove={onPointerMove}
          onPointerUp={() => (drag.current = null)}
        >
          <img src={url} alt="Imagen a recortar" className="size-full" draggable={false} />
          {/* Zonas fuera del recorte, oscurecidas */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 bg-black/55"
            style={{ height: pct(rect.y, dims.h) }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/55"
            style={{ height: pct(dims.h - rect.y - rect.height, dims.h) }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute left-0 bg-black/55"
            style={{
              top: pct(rect.y, dims.h),
              height: pct(rect.height, dims.h),
              width: pct(rect.x, dims.w),
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute right-0 bg-black/55"
            style={{
              top: pct(rect.y, dims.h),
              height: pct(rect.height, dims.h),
              width: pct(dims.w - rect.x - rect.width, dims.w),
            }}
          />
          <div
            role="slider"
            tabIndex={0}
            aria-label="Zona de recorte. Usa las flechas para moverla (Mayús para pasos de 10 px)."
            aria-valuetext={`x ${rect.x}, y ${rect.y}, ${rect.width} por ${rect.height} píxeles`}
            aria-valuenow={rect.x}
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            data-mode="move"
            className="absolute cursor-move border-2 border-white outline-offset-4"
            style={{
              left: pct(rect.x, dims.w),
              top: pct(rect.y, dims.h),
              width: pct(rect.width, dims.w),
              height: pct(rect.height, dims.h),
            }}
            data-testid="crop-box"
          >
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className="border border-white/30" />
              ))}
            </div>
            {(['nw', 'ne', 'sw', 'se'] as Handle[]).map((h) => (
              <span
                key={h}
                onPointerDown={onPointerDown}
                data-mode={h}
                aria-hidden
                className="border-primary absolute size-4 rounded-sm border-2 bg-white"
                style={{
                  [h.includes('n') ? 'top' : 'bottom']: -8,
                  [h.includes('w') ? 'left' : 'right']: -8,
                  cursor: h === 'nw' || h === 'se' ? 'nwse-resize' : 'nesw-resize',
                }}
              />
            ))}
          </div>
        </div>
      </Panel>
      <Panel title="Recorte">
        <Segmented label="Proporción" value={ratioId} onChange={changeRatio} options={RATIOS} />
        <div className="grid grid-cols-2 gap-3">
          <InputField
            label="X"
            type="number"
            value={rect.x}
            onChange={(e) => setNum('x', Number(e.target.value))}
          />
          <InputField
            label="Y"
            type="number"
            value={rect.y}
            onChange={(e) => setNum('y', Number(e.target.value))}
          />
          <InputField
            label="Ancho"
            type="number"
            value={rect.width}
            onChange={(e) => setNum('width', Number(e.target.value))}
            disabled={ratio !== null}
          />
          <InputField
            label="Alto"
            type="number"
            value={rect.height}
            onChange={(e) => setNum('height', Number(e.target.value))}
            disabled={ratio !== null}
          />
        </div>
        <p className="text-muted-foreground text-xs" data-testid="crop-size">
          Resultado: {rect.width}×{rect.height} px (original {dims.w}×{dims.h})
        </p>
        <SelectField
          label="Formato"
          value={format}
          onChange={(e) => setFormat(e.target.value as OutputType | 'same')}
          options={[
            { value: 'same', label: 'Igual que el original' },
            { value: 'image/jpeg', label: 'JPG' },
            { value: 'image/png', label: 'PNG' },
            { value: 'image/webp', label: 'WEBP' },
          ]}
        />
        <Button className="w-full" onClick={() => void crop()} disabled={busy}>
          <Crop aria-hidden /> Recortar y descargar <Download aria-hidden />
        </Button>
        <Button
          variant="ghost"
          className="w-full"
          onClick={() => {
            setFile(null)
            setDims(null)
          }}
        >
          <RotateCcw aria-hidden /> Otra imagen
        </Button>
      </Panel>
    </div>
  )
}
