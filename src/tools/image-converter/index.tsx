import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField, RangeField, Segmented } from '@/components/tool-kit/fields'
import { FieldRow } from '@/components/tool-kit/Panel'
import { outputName } from '@/lib/download'
import { FORMAT_EXT, processImage } from '../_shared/image'
import type { OutputType } from '../_shared/image-pipeline'
import { ImageBatch } from '../_shared/ImageBatch'
import { useEncodeSupport } from '../_shared/useEncodeSupport'

const TARGETS: { value: OutputType; label: string }[] = [
  { value: 'image/jpeg', label: 'JPG' },
  { value: 'image/png', label: 'PNG' },
  { value: 'image/webp', label: 'WEBP' },
  { value: 'image/avif', label: 'AVIF' },
]

export default function ImageConverter({ initialFiles, onRun }: ToolComponentProps) {
  const [format, setFormat] = useState<OutputType>('image/webp')
  const [quality, setQuality] = useState(85)
  const [bg, setBg] = useState('#ffffff')
  const support = useEncodeSupport(['image/webp', 'image/avif'])
  const options = TARGETS.filter((t) => support[t.value] !== false)
  const lossy = format !== 'image/png'

  return (
    <ImageBatch
      accept="image/*,.svg"
      process={async (file) => {
        const r = await processImage(file, { format, quality: quality / 100, background: bg })
        return { ...r, name: outputName(file.name, '', FORMAT_EXT[format]) }
      }}
      optionsKey={`${format}-${quality}-${bg}`}
      runLabel="Convertir"
      onRun={onRun}
      initialFiles={initialFiles}
      zipName="imagenes-convertidas.zip"
      hint="Admite JPG, PNG, WEBP, AVIF, GIF (primer fotograma), BMP y SVG."
      options={
        <>
          <Segmented label="Convertir a" value={format} onChange={setFormat} options={options} />
          {support['image/avif'] === false && (
            <p className="text-muted-foreground text-xs">
              Tu navegador no puede exportar AVIF (Chrome y Edge sí pueden).
            </p>
          )}
          <FieldRow>
            {lossy && (
              <RangeField
                label="Calidad"
                value={quality}
                min={40}
                max={100}
                onChange={setQuality}
                format={(v) => `${v} %`}
              />
            )}
            {format === 'image/jpeg' && (
              <InputField
                label="Fondo para zonas transparentes"
                type="color"
                value={bg}
                onChange={(e) => setBg(e.target.value)}
                className="w-56"
              />
            )}
          </FieldRow>
        </>
      }
    />
  )
}
