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
import { formatTime } from '../_shared/audio'
import { CODEC_NAMES, readMp4Info, type Mp4Info } from '../_shared/mp4'
import { loadVideo } from '../_shared/video'

interface Report {
  file: File
  format: string
  duration?: number
  width?: number
  height?: number
  playable: boolean
  mp4?: Mp4Info
}

export default function VideoMetadataViewer({ initialFiles, onRun }: ToolComponentProps) {
  const [r, setR] = useState<Report | null>(null)
  const open = useCallback(
    async (files: File[]) => {
      const file = files[0]
      if (!file) return
      try {
        const d = await detectFile(file)
        const mp4 =
          d.format === 'mp4' || d.format === 'mov' || d.format === 'avif'
            ? await readMp4Info(file).catch(() => undefined)
            : undefined
        let v: Awaited<ReturnType<typeof loadVideo>> | null = null
        try {
          v = await loadVideo(file)
        } catch {
          v = null
        }
        const vt = mp4?.tracks.find((t) => t.type === 'video')
        setR({
          file,
          format: d.label,
          duration: v?.duration ?? mp4?.duration,
          width: v?.width || vt?.width,
          height: v?.height || vt?.height,
          playable: v !== null,
          ...(mp4 ? { mp4 } : {}),
        })
        v?.dispose()
        onRun()
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'No se pudo leer el vídeo')
      }
    },
    [onRun],
  )
  useInitialFiles(initialFiles, open)
  const ratio =
    r?.width && r.height
      ? (() => {
          const g = (a: number, b: number): number => (b ? g(b, a % b) : a)
          const k = g(r.width, r.height)
          return `${r.width / k}:${r.height / k}`
        })()
      : '—'
  return (
    <ToolStack>
      <FileUploader
        onFiles={(f) => void open(f)}
        multiple={false}
        accept="video/*,.mp4,.mov,.webm,.m4v,.mkv"
        title="Arrastra un vídeo o haz clic para elegirlo"
        hint="MP4, MOV, WEBM… Solo se leen los metadatos: el vídeo no se sube."
      />
      {r && (
        <>
          <StatGrid
            stats={[
              { label: 'Duración', value: r.duration ? formatTime(r.duration, 2) : '—' },
              { label: 'Resolución', value: r.width ? `${r.width}×${r.height}` : '—' },
              { label: 'Proporción', value: ratio },
              { label: 'Contenedor', value: r.format.replace('Vídeo ', '') },
              { label: 'Tamaño', value: formatBytes(r.file.size) },
              {
                label: 'Tasa media',
                value: r.duration
                  ? `${Math.round((r.file.size * 8) / r.duration / 1000).toLocaleString('es-ES')} kbps`
                  : '—',
              },
            ]}
          />
          {!r.playable && (
            <p
              className="bg-warning-soft text-warning-foreground rounded-md p-3 text-sm"
              role="status"
            >
              Tu navegador no puede reproducir este vídeo (códec no compatible), pero se han leído
              los metadatos del contenedor.
            </p>
          )}
          {r.mp4 && (
            <Panel title="Pistas y contenedor" bodyClassName="p-0">
              <dl className="divide-border divide-y text-sm" data-testid="video-tracks">
                <div className="grid gap-1 px-4 py-2 sm:grid-cols-[12rem_1fr]">
                  <dt className="text-muted-foreground text-xs">Marca</dt>
                  <dd>
                    {r.mp4.brand} ({r.mp4.compatible.join(', ')})
                  </dd>
                </div>
                {r.mp4.created && r.mp4.created.getUTCFullYear() > 1970 && (
                  <div className="grid gap-1 px-4 py-2 sm:grid-cols-[12rem_1fr]">
                    <dt className="text-muted-foreground text-xs">Fecha de creación</dt>
                    <dd>{r.mp4.created.toLocaleString('es-ES')}</dd>
                  </div>
                )}
                {r.mp4.tracks.map((t, i) => (
                  <div key={i} className="grid gap-1 px-4 py-2 sm:grid-cols-[12rem_1fr]">
                    <dt className="text-muted-foreground text-xs">
                      Pista {i + 1} ·{' '}
                      {t.type === 'video' ? 'vídeo' : t.type === 'audio' ? 'audio' : 'otra'}
                    </dt>
                    <dd>
                      {CODEC_NAMES[t.codec] ?? t.codec}
                      {t.width ? ` · ${t.width}×${t.height}` : ''}
                      {t.sampleRate
                        ? ` · ${t.sampleRate.toLocaleString('es-ES')} Hz · ${t.channels === 1 ? 'mono' : t.channels === 2 ? 'estéreo' : `${t.channels} canales`}`
                        : ''}
                    </dd>
                  </div>
                ))}
              </dl>
            </Panel>
          )}
          <Panel>
            <OutputField
              label="Informe JSON"
              value={JSON.stringify(
                {
                  archivo: r.file.name,
                  tamaño: r.file.size,
                  duracion: r.duration,
                  ancho: r.width,
                  alto: r.height,
                  reproducible: r.playable,
                  contenedor: r.mp4,
                },
                null,
                2,
              )}
              filename="video-metadatos.json"
              mime="application/json"
              rows={6}
            />
          </Panel>
        </>
      )}
    </ToolStack>
  )
}
