import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, InputField, RangeField } from '@/components/tool-kit/fields'
import { FieldRow } from '@/components/tool-kit/Panel'
import { outputName } from '@/lib/download'
import { FORMAT_EXT, processImage, sameFormatAs } from '../_shared/image'
import type { OutputType } from '../_shared/image-pipeline'
import { ImageBatch } from '../_shared/ImageBatch'

export default function ImageCompressor({ initialFiles, onRun }: ToolComponentProps) {
  const [quality, setQuality] = useState(75)
  const [colors, setColors] = useState(128)
  const [toWebp, setToWebp] = useState(false)
  const [limit, setLimit] = useState(false)
  const [maxSide, setMaxSide] = useState(1920)

  const process = async (file: File) => {
    const same = sameFormatAs(file)
    const format: OutputType = toWebp ? 'image/webp' : same === 'image/png' ? 'png8' : same
    const r = await processImage(file, {
      format,
      quality: quality / 100,
      colors,
      ...(limit
        ? { resizeRule: { type: 'max' as const, maxWidth: maxSide, maxHeight: maxSide } }
        : {}),
    })
    // Si la versión «comprimida» pesa más, se conserva el original (sin pérdida).
    if (r.blob.size >= file.size && !toWebp && !limit) {
      return { blob: file, name: file.name, note: 'Ya estaba optimizada: se conserva el original.' }
    }
    return { ...r, name: outputName(file.name, '-comprimida', FORMAT_EXT[format]) }
  }

  return (
    <ImageBatch
      accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
      process={process}
      optionsKey={`${quality}-${colors}-${toWebp}-${limit}-${maxSide}`}
      runLabel="Comprimir"
      onRun={onRun}
      initialFiles={initialFiles}
      showSavings
      zipName="imagenes-comprimidas.zip"
      options={
        <>
          <FieldRow>
            <RangeField
              label="Calidad JPG / WEBP"
              value={quality}
              min={30}
              max={95}
              onChange={setQuality}
              format={(v) => `${v} %`}
              hint="70-80 suele ser imperceptible."
            />
            <RangeField
              label="Colores en PNG"
              value={colors}
              min={16}
              max={256}
              step={16}
              onChange={setColors}
              hint="Reducir la paleta comprime PNG con pérdida (como hace TinyPNG)."
            />
          </FieldRow>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <CheckboxField
              label="Convertir a WEBP (suele pesar mucho menos)"
              checked={toWebp}
              onChange={setToWebp}
            />
            <CheckboxField label="Limitar tamaño máximo" checked={limit} onChange={setLimit} />
            {limit && (
              <InputField
                label="Lado mayor (px)"
                type="number"
                min={64}
                max={10000}
                value={maxSide}
                onChange={(e) => setMaxSide(Number(e.target.value) || 1920)}
                className="w-36"
              />
            )}
          </div>
        </>
      }
    />
  )
}
