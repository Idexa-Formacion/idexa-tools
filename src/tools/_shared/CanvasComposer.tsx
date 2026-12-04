import { Download, ImagePlus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  InputField,
  RangeField,
  Segmented,
  SelectField,
  TextAreaField,
} from '@/components/tool-kit/fields'
import { FieldRow, Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/lib/download'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { decodeImage } from './image'
import { fitRect } from './image-pipeline'
import type { SizePreset } from './social-presets'
import { wrapText } from './text-layout'

export interface ComposerDefaults {
  title: string
  subtitle: string
  badge: string
  c1: string
  c2: string
  titleScale: number
}

interface Props {
  presets: SizePreset[]
  defaults: ComposerDefaults
  filePrefix: string
  initialFiles: File[]
  onRun: () => void
  tips?: string
}

type Bg = 'gradient' | 'color' | 'image'
const FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif'

export function CanvasComposer({
  presets,
  defaults,
  filePrefix,
  initialFiles,
  onRun,
  tips,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [presetId, setPresetId] = useState(presets[0]?.id ?? '')
  const [bg, setBg] = useState<Bg>('gradient')
  const [c1, setC1] = useState(defaults.c1)
  const [c2, setC2] = useState(defaults.c2)
  const [image, setImage] = useState<{
    source: CanvasImageSource
    width: number
    height: number
    close: () => void
  } | null>(null)
  const [overlay, setOverlay] = useState(45)
  const [title, setTitle] = useState(defaults.title)
  const [subtitle, setSubtitle] = useState(defaults.subtitle)
  const [badge, setBadge] = useState(defaults.badge)
  const [textColor, setTextColor] = useState('#ffffff')
  const [accent, setAccent] = useState('#f4b030')
  const [align, setAlign] = useState<'left' | 'center'>('left')
  const [vpos, setVpos] = useState<'top' | 'center' | 'bottom'>('center')
  const [titleScale, setTitleScale] = useState(defaults.titleScale)
  const preset = presets.find((p) => p.id === presetId) ?? presets[0]

  const loadImage = async (files: File[]) => {
    const f = files[0]
    if (!f) return
    try {
      const img = await decodeImage(f)
      setImage((old) => {
        old?.close()
        return img
      })
      setBg('image')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo abrir la imagen')
    }
  }
  useInitialFiles(initialFiles, loadImage)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !preset) return
    const W = preset.width
    const H = preset.height
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    // Fondo
    if (bg === 'image' && image) {
      const r = fitRect(image.width, image.height, W, H, 'cover')
      ctx.drawImage(image.source, r.x, r.y, r.width, r.height)
      ctx.fillStyle = `rgba(0,0,0,${overlay / 100})`
      ctx.fillRect(0, 0, W, H)
    } else if (bg === 'gradient') {
      const g = ctx.createLinearGradient(0, 0, W, H)
      g.addColorStop(0, c1)
      g.addColorStop(1, c2)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
    } else {
      ctx.fillStyle = c1
      ctx.fillRect(0, 0, W, H)
    }
    // Texto
    const pad = Math.round(Math.min(W, H) * 0.08)
    const maxW = W - pad * 2
    const base = Math.min(W, H)
    const titleSize = Math.round(base * 0.11 * titleScale)
    const subSize = Math.round(titleSize * 0.42)
    const badgeSize = Math.round(titleSize * 0.32)
    ctx.textBaseline = 'top'
    ctx.font = `800 ${titleSize}px ${FONT}`
    const titleLines = title.trim() ? wrapText(ctx, title.trim(), maxW, 4) : []
    ctx.font = `500 ${subSize}px ${FONT}`
    const subLines = subtitle.trim() ? wrapText(ctx, subtitle.trim(), maxW, 3) : []
    const badgeH = badge.trim() ? badgeSize * 2 : 0
    const gap = Math.round(titleSize * 0.35)
    const blockH =
      badgeH +
      (badgeH ? gap : 0) +
      titleLines.length * titleSize * 1.08 +
      (subLines.length ? gap + subLines.length * subSize * 1.3 : 0)
    let y = vpos === 'top' ? pad : vpos === 'bottom' ? H - pad - blockH : (H - blockH) / 2
    const x = align === 'left' ? pad : W / 2
    ctx.textAlign = align
    if (badge.trim()) {
      ctx.font = `700 ${badgeSize}px ${FONT}`
      const bw = ctx.measureText(badge.trim().toUpperCase()).width + badgeSize * 1.4
      const bx = align === 'left' ? pad : W / 2 - bw / 2
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.roundRect(bx, y, bw, badgeH, badgeH / 2)
      ctx.fill()
      ctx.fillStyle = '#1d1a22'
      ctx.textAlign = 'center'
      ctx.fillText(badge.trim().toUpperCase(), bx + bw / 2, y + badgeSize * 0.5)
      ctx.textAlign = align
      y += badgeH + gap
    }
    ctx.fillStyle = textColor
    ctx.shadowColor = bg === 'image' ? 'rgba(0,0,0,0.35)' : 'transparent'
    ctx.shadowBlur = titleSize * 0.15
    ctx.font = `800 ${titleSize}px ${FONT}`
    for (const line of titleLines) {
      ctx.fillText(line, x, y)
      y += titleSize * 1.08
    }
    if (subLines.length) {
      y += gap
      ctx.font = `500 ${subSize}px ${FONT}`
      ctx.globalAlpha = 0.9
      for (const line of subLines) {
        ctx.fillText(line, x, y)
        y += subSize * 1.3
      }
      ctx.globalAlpha = 1
    }
    ctx.shadowColor = 'transparent'
  }, [
    preset,
    bg,
    c1,
    c2,
    image,
    overlay,
    title,
    subtitle,
    badge,
    textColor,
    accent,
    align,
    vpos,
    titleScale,
  ])

  const exportAs = (type: 'image/png' | 'image/jpeg') => {
    canvasRef.current?.toBlob(
      (b) => {
        if (!b) return toast.error('No se pudo generar la imagen')
        downloadBlob(
          b,
          `${filePrefix}-${preset?.width}x${preset?.height}.${type === 'image/png' ? 'png' : 'jpg'}`,
        )
        onRun()
      },
      type,
      0.92,
    )
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Panel
        title="Vista previa"
        actions={
          <span className="text-muted-foreground text-xs">
            {preset?.width}×{preset?.height} px
          </span>
        }
        bodyClassName="flex justify-center bg-surface-2/40 p-4"
      >
        <canvas
          ref={canvasRef}
          className="h-auto max-h-[70vh] w-auto max-w-full rounded-md shadow-md"
          role="img"
          aria-label={`Vista previa: ${title}`}
          data-testid="composer-canvas"
        />
      </Panel>
      <div className="space-y-4">
        <Panel title="Formato y fondo">
          <SelectField
            label="Tamaño"
            value={presetId}
            onChange={(e) => setPresetId(e.target.value)}
            options={presets.map((p) => ({
              value: p.id,
              label: `${p.label} · ${p.width}×${p.height}`,
            }))}
          />
          <Segmented
            label="Fondo"
            value={bg}
            onChange={setBg}
            options={[
              { value: 'gradient', label: 'Degradado' },
              { value: 'color', label: 'Color' },
              { value: 'image', label: 'Foto' },
            ]}
          />
          {bg !== 'image' ? (
            <FieldRow>
              <InputField
                label={bg === 'gradient' ? 'Color inicial' : 'Color'}
                type="color"
                value={c1}
                onChange={(e) => setC1(e.target.value)}
              />
              {bg === 'gradient' && (
                <InputField
                  label="Color final"
                  type="color"
                  value={c2}
                  onChange={(e) => setC2(e.target.value)}
                />
              )}
            </FieldRow>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <label className="border-border bg-surface hover:bg-surface-2 inline-flex h-8 cursor-pointer items-center gap-2 rounded-md border px-3 text-[13px] font-medium shadow-xs">
                  <ImagePlus className="size-4" aria-hidden />{' '}
                  {image ? 'Cambiar foto' : 'Elegir foto'}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    data-testid="composer-image-input"
                    onChange={(e) => {
                      void loadImage(Array.from(e.target.files ?? []))
                      e.target.value = ''
                    }}
                  />
                </label>
                {image && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      image.close()
                      setImage(null)
                      setBg('gradient')
                    }}
                  >
                    <X aria-hidden /> Quitar
                  </Button>
                )}
              </div>
              <RangeField
                label="Oscurecer la foto"
                value={overlay}
                min={0}
                max={85}
                onChange={setOverlay}
                format={(v) => `${v} %`}
                hint="Mejora la legibilidad del texto."
              />
            </>
          )}
        </Panel>
        <Panel title="Texto">
          <TextAreaField
            label="Título"
            rows={2}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <InputField
            label="Subtítulo"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
          <InputField
            label="Etiqueta (opcional)"
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
            maxLength={24}
          />
          <RangeField
            label="Tamaño del título"
            value={titleScale}
            min={0.5}
            max={1.8}
            step={0.05}
            onChange={setTitleScale}
            format={(v) => `${Math.round(v * 100)} %`}
          />
          <FieldRow>
            <InputField
              label="Color del texto"
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
            />
            <InputField
              label="Color de la etiqueta"
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
            />
          </FieldRow>
          <div className="flex flex-wrap gap-4">
            <Segmented
              label="Alineación"
              value={align}
              onChange={setAlign}
              options={[
                { value: 'left', label: 'Izquierda' },
                { value: 'center', label: 'Centro' },
              ]}
            />
            <Segmented
              label="Posición"
              value={vpos}
              onChange={setVpos}
              options={[
                { value: 'top', label: 'Arriba' },
                { value: 'center', label: 'Centro' },
                { value: 'bottom', label: 'Abajo' },
              ]}
            />
          </div>
        </Panel>
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={() => exportAs('image/png')}>
            <Download aria-hidden /> PNG
          </Button>
          <Button variant="secondary" onClick={() => exportAs('image/jpeg')}>
            <Download aria-hidden /> JPG
          </Button>
        </div>
        {tips && <p className="text-muted-foreground text-xs">{tips}</p>}
      </div>
    </div>
  )
}
