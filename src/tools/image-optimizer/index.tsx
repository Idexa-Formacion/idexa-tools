import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CheckboxField, InputField, RangeField } from '@/components/tool-kit/fields'
import { FieldRow } from '@/components/tool-kit/Panel'
import { formatBytes } from '@/lib/format'
import { outputName } from '@/lib/download'
import { FORMAT_EXT, FORMAT_NAME, processImage } from '../_shared/image'
import type { OutputType, PipelineResult } from '../_shared/image-pipeline'
import { ImageBatch } from '../_shared/ImageBatch'
import { useEncodeSupport } from '../_shared/useEncodeSupport'

export default function ImageOptimizer({ initialFiles, onRun }: ToolComponentProps) {
  const [maxWidth, setMaxWidth] = useState(1920)
  const [quality, setQuality] = useState(78)
  const [allowAvif, setAllowAvif] = useState(false)
  const support = useEncodeSupport(['image/webp', 'image/avif'])

  const process = async (file: File) => {
    const candidates: OutputType[] = ['image/jpeg', 'png8']
    if (support['image/webp']) candidates.push('image/webp')
    if (allowAvif && support['image/avif']) candidates.push('image/avif')
    const results: { format: OutputType; r: PipelineResult }[] = []
    for (const format of candidates) {
      try {
        results.push({
          format,
          r: await processImage(file, {
            format,
            quality: quality / 100,
            colors: 256,
            resizeRule: { type: 'max', maxWidth, maxHeight: maxWidth * 4 },
          }),
        })
      } catch {
        /* formato no disponible: se ignora */
      }
    }
    const best = results.sort((a, b) => a.r.blob.size - b.r.blob.size)[0]
    if (!best) throw new Error('No se pudo optimizar esta imagen')
    const summary = results
      .map((x) => `${FORMAT_NAME[x.format]} ${formatBytes(x.r.blob.size)}`)
      .join(' · ')
    return {
      ...best.r,
      name: outputName(file.name, '-web', FORMAT_EXT[best.format]),
      note: `Elegido ${FORMAT_NAME[best.format]}. Probados: ${summary}`,
    }
  }

  return (
    <ImageBatch
      accept="image/*"
      process={process}
      optionsKey={`${maxWidth}-${quality}-${allowAvif}-${support['image/webp']}`}
      runLabel="Optimizar"
      onRun={onRun}
      initialFiles={initialFiles}
      showSavings
      zipName="imagenes-optimizadas.zip"
      hint="Prueba varios formatos y se queda con el más ligero. Ideal para publicar en la web."
      options={
        <>
          <FieldRow>
            <InputField
              label="Ancho máximo (px)"
              type="number"
              min={320}
              max={8000}
              value={maxWidth}
              onChange={(e) => setMaxWidth(Number(e.target.value) || 1920)}
              hint="No se amplían imágenes más pequeñas."
            />
            <RangeField
              label="Calidad"
              value={quality}
              min={50}
              max={95}
              onChange={setQuality}
              format={(v) => `${v} %`}
            />
          </FieldRow>
          {support['image/avif'] && (
            <CheckboxField
              label="Permitir AVIF (más ligero; compatible con navegadores actuales, más lento de generar)"
              checked={allowAvif}
              onChange={setAllowAvif}
            />
          )}
        </>
      }
    />
  )
}
