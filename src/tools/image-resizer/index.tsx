import { useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField, RangeField, Segmented, SelectField } from '@/components/tool-kit/fields'
import { FieldRow } from '@/components/tool-kit/Panel'
import { outputName } from '@/lib/download'
import { FORMAT_EXT, processImage, sameFormatAs } from '../_shared/image'
import type { ResizeRule } from '../_shared/image-pipeline'
import { ImageBatch } from '../_shared/ImageBatch'

type Mode = 'percent' | 'width' | 'height' | 'exact' | 'max'

export default function ImageResizer({ initialFiles, onRun }: ToolComponentProps) {
  const [mode, setMode] = useState<Mode>('width')
  const [percent, setPercent] = useState(50)
  const [width, setWidth] = useState(1200)
  const [height, setHeight] = useState(800)
  const [fit, setFit] = useState<'fill' | 'contain' | 'cover'>('cover')
  const [bg, setBg] = useState('#ffffff')

  const rule = (): ResizeRule => {
    switch (mode) {
      case 'percent':
        return { type: 'percent', percent }
      case 'width':
        return { type: 'exact', width, fit: 'fill' }
      case 'height':
        return { type: 'exact', height, fit: 'fill' }
      case 'max':
        return { type: 'max', maxWidth: width, maxHeight: height }
      case 'exact':
        return { type: 'exact', width, height, fit }
    }
  }

  return (
    <ImageBatch
      accept="image/*"
      process={async (file) => {
        const format = sameFormatAs(file)
        const r = await processImage(file, {
          format,
          quality: 0.92,
          resizeRule: rule(),
          background: bg,
        })
        return { ...r, name: outputName(file.name, `-${r.width}x${r.height}`, FORMAT_EXT[format]) }
      }}
      optionsKey={`${mode}-${percent}-${width}-${height}-${fit}-${bg}`}
      runLabel="Redimensionar"
      onRun={onRun}
      initialFiles={initialFiles}
      zipName="imagenes-redimensionadas.zip"
      options={
        <>
          <Segmented
            label="Modo"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'width', label: 'Por ancho' },
              { value: 'height', label: 'Por alto' },
              { value: 'percent', label: 'Porcentaje' },
              { value: 'max', label: 'Máximo (sin ampliar)' },
              { value: 'exact', label: 'Tamaño exacto' },
            ]}
          />
          {mode === 'percent' ? (
            <RangeField
              label="Escala"
              value={percent}
              min={5}
              max={300}
              step={5}
              onChange={setPercent}
              format={(v) => `${v} %`}
            />
          ) : (
            <FieldRow>
              {mode !== 'height' && (
                <InputField
                  label={mode === 'max' ? 'Ancho máximo (px)' : 'Ancho (px)'}
                  type="number"
                  min={1}
                  max={20000}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value) || 1)}
                />
              )}
              {mode !== 'width' && (
                <InputField
                  label={mode === 'max' ? 'Alto máximo (px)' : 'Alto (px)'}
                  type="number"
                  min={1}
                  max={20000}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value) || 1)}
                />
              )}
              {mode === 'exact' && (
                <SelectField
                  label="Ajuste"
                  value={fit}
                  onChange={(e) => setFit(e.target.value as typeof fit)}
                  options={[
                    { value: 'cover', label: 'Recortar para llenar' },
                    { value: 'contain', label: 'Encajar con bandas' },
                    { value: 'fill', label: 'Estirar (deforma)' },
                  ]}
                />
              )}
              {mode === 'exact' && fit === 'contain' && (
                <InputField
                  label="Color de las bandas"
                  type="color"
                  value={bg}
                  onChange={(e) => setBg(e.target.value)}
                />
              )}
            </FieldRow>
          )}
          {(mode === 'width' || mode === 'height') && (
            <p className="text-muted-foreground text-xs">Se mantiene la proporción original.</p>
          )}
        </>
      }
    />
  )
}
