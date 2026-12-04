import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { detectFile } from '@/features/files/detect'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { useObjectUrl } from '@/lib/useObjectUrl'
import { bufferChannels, decodeAudio, formatTime, levels } from '../_shared/audio'
import { Waveform } from '../_shared/Waveform'

interface Report {
  file: File
  buffer: AudioBuffer
  format: string
  peakDb: number
  rmsDb: number
  clipping: number
}

const db = (v: number) =>
  Number.isFinite(v) ? `${v.toLocaleString('es-ES', { maximumFractionDigits: 1 })} dBFS` : '−∞ dBFS'

export default function AudioInspector({ initialFiles, onRun }: ToolComponentProps) {
  const [r, setR] = useState<Report | null>(null)
  const [busy, setBusy] = useState(false)
  const url = useObjectUrl(r?.file)
  const open = useCallback(
    async (files: File[]) => {
      const file = files[0]
      if (!file) return
      setBusy(true)
      try {
        const [buffer, d] = await Promise.all([decodeAudio(file), detectFile(file)])
        const l = levels(bufferChannels(buffer))
        setR({ file, buffer, format: d.label, ...l })
        onRun()
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'No se pudo analizar el audio')
      } finally {
        setBusy(false)
      }
    },
    [onRun],
  )
  useInitialFiles(initialFiles, open)
  return (
    <ToolStack>
      <FileUploader
        onFiles={(f) => void open(f)}
        multiple={false}
        accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.flac,.webm"
        title={busy ? 'Analizando…' : 'Arrastra un archivo de audio o haz clic para elegirlo'}
        hint="MP3, WAV, M4A/AAC, OGG o FLAC (según tu navegador). No se sube."
      />
      {r && (
        <>
          <Panel title={r.file.name}>
            <Waveform buffer={r.buffer} />
            {url && (
              // Vista previa del archivo del propio usuario: no hay subtítulos que asociar.
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <audio
                controls
                src={url}
                className="w-full"
                aria-label={`Reproducir ${r.file.name}`}
              />
            )}
          </Panel>
          <StatGrid
            stats={[
              { label: 'Duración', value: formatTime(r.buffer.duration, 2) },
              {
                label: 'Frecuencia de muestreo',
                value: `${r.buffer.sampleRate.toLocaleString('es-ES')} Hz`,
              },
              {
                label: 'Canales',
                value:
                  r.buffer.numberOfChannels === 1
                    ? 'Mono'
                    : r.buffer.numberOfChannels === 2
                      ? 'Estéreo'
                      : r.buffer.numberOfChannels,
              },
              { label: 'Formato', value: r.format.replace('Audio ', '') },
              { label: 'Tamaño', value: formatBytes(r.file.size) },
              {
                label: 'Tasa media',
                value: `${Math.round((r.file.size * 8) / r.buffer.duration / 1000).toLocaleString('es-ES')} kbps`,
              },
              { label: 'Pico', value: db(r.peakDb) },
              { label: 'Nivel RMS', value: db(r.rmsDb) },
            ]}
          />
          {r.clipping > 0 && (
            <p
              className="bg-warning-soft text-warning-foreground rounded-md p-3 text-sm"
              role="status"
            >
              Se detectan {r.clipping.toLocaleString('es-ES')} muestras saturadas (clipping).
            </p>
          )}
          <Panel>
            <OutputField
              label="Informe JSON"
              value={JSON.stringify(
                {
                  archivo: r.file.name,
                  duracionSegundos: Number(r.buffer.duration.toFixed(3)),
                  frecuenciaHz: r.buffer.sampleRate,
                  canales: r.buffer.numberOfChannels,
                  picoDbfs: Number(r.peakDb.toFixed(2)),
                  rmsDbfs: Number(r.rmsDb.toFixed(2)),
                  muestrasSaturadas: r.clipping,
                },
                null,
                2,
              )}
              filename="audio-informe.json"
              mime="application/json"
              rows={5}
            />
          </Panel>
        </>
      )}
    </ToolStack>
  )
}
