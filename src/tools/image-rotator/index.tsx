import { FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from 'lucide-react'
import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { Button } from '@/components/ui/button'
import { outputName } from '@/lib/download'
import { FORMAT_EXT, processImage, sameFormatAs } from '../_shared/image'
import { ImageBatch } from '../_shared/ImageBatch'

type Rot = 0 | 90 | 180 | 270

export default function ImageRotator({ initialFiles, onRun }: ToolComponentProps) {
  const [rotate, setRotate] = useState<Rot>(90)
  const [flipH, setFlipH] = useState(false)
  const [flipV, setFlipV] = useState(false)
  const turn = (d: 90 | -90) => setRotate((r) => ((((r + d) % 360) + 360) % 360) as Rot)
  return (
    <ImageBatch
      accept="image/*"
      process={async (file) => {
        const format = sameFormatAs(file)
        const r = await processImage(file, { format, quality: 0.95, rotate, flipH, flipV })
        return { ...r, name: outputName(file.name, '-girada', FORMAT_EXT[format]) }
      }}
      optionsKey={`${rotate}-${flipH}-${flipV}`}
      runLabel="Aplicar"
      onRun={onRun}
      initialFiles={initialFiles}
      zipName="imagenes-giradas.zip"
      options={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => turn(-90)}>
            <RotateCcw aria-hidden /> 90° izquierda
          </Button>
          <Button variant="secondary" onClick={() => turn(90)}>
            <RotateCw aria-hidden /> 90° derecha
          </Button>
          <Button
            variant={flipH ? 'soft' : 'secondary'}
            aria-pressed={flipH}
            onClick={() => setFlipH((v) => !v)}
          >
            <FlipHorizontal2 aria-hidden /> Espejo horizontal
          </Button>
          <Button
            variant={flipV ? 'soft' : 'secondary'}
            aria-pressed={flipV}
            onClick={() => setFlipV((v) => !v)}
          >
            <FlipVertical2 aria-hidden /> Espejo vertical
          </Button>
          <p
            className="text-muted-foreground w-full text-sm"
            aria-live="polite"
            data-testid="rotation-summary"
          >
            Giro: <strong className="text-foreground">{rotate}°</strong>
            {flipH ? ' · espejo horizontal' : ''}
            {flipV ? ' · espejo vertical' : ''}. Las fotos se reencuadran con calidad 95 %.
          </p>
        </div>
      }
    />
  )
}
