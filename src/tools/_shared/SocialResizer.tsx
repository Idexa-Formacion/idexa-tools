import { useState } from 'react'
import { InputField, Segmented, SelectField } from '@/components/tool-kit/fields'
import { FieldRow } from '@/components/tool-kit/Panel'
import { outputName } from '@/lib/download'
import { processImage } from './image'
import { ImageBatch } from './ImageBatch'
import type { SizePreset } from './social-presets'

interface Props {
  presets: SizePreset[]
  network: string
  initialFiles: File[]
  onRun: () => void
}

export function SocialResizer({ presets, network, initialFiles, onRun }: Props) {
  const [presetId, setPresetId] = useState(presets[0]?.id ?? '')
  const [fit, setFit] = useState<'cover' | 'contain'>('cover')
  const [bg, setBg] = useState('#ffffff')
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg')
  const preset = presets.find((p) => p.id === presetId) ?? presets[0]
  return (
    <ImageBatch
      accept="image/*"
      process={async (file) => {
        if (!preset) throw new Error('Sin formato')
        const r = await processImage(file, {
          format,
          quality: 0.9,
          resize: { width: preset.width, height: preset.height, fit },
          background: bg,
        })
        return {
          ...r,
          name: outputName(
            file.name,
            `-${network}-${preset.id}`,
            format === 'image/jpeg' ? 'jpg' : 'png',
          ),
        }
      }}
      optionsKey={`${presetId}-${fit}-${bg}-${format}`}
      runLabel="Adaptar"
      onRun={onRun}
      initialFiles={initialFiles}
      zipName={`imagenes-${network}.zip`}
      options={
        <>
          <FieldRow>
            <SelectField
              label="Formato de destino"
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
              options={presets.map((p) => ({
                value: p.id,
                label: `${p.label} · ${p.width}×${p.height}`,
              }))}
            />
            <SelectField
              label="Archivo"
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              options={[
                { value: 'image/jpeg', label: 'JPG (fotos)' },
                { value: 'image/png', label: 'PNG (gráficos, texto)' },
              ]}
            />
          </FieldRow>
          <div className="flex flex-wrap items-end gap-6">
            <Segmented
              label="Ajuste"
              value={fit}
              onChange={setFit}
              options={[
                { value: 'cover', label: 'Recortar al centro' },
                { value: 'contain', label: 'Encajar completa' },
              ]}
            />
            {(fit === 'contain' || format === 'image/jpeg') && (
              <InputField
                label="Color de fondo"
                type="color"
                value={bg}
                onChange={(e) => setBg(e.target.value)}
                className="w-32"
              />
            )}
          </div>
          <p className="text-muted-foreground text-xs">
            Medidas recomendadas públicamente por cada red (revisión: diciembre de 2026). Pueden
            cambiar.
          </p>
        </>
      }
    />
  )
}
