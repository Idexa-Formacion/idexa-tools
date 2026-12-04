import { Camera, Images } from 'lucide-react'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { ProcessingStatus, type ProcessingState } from '@/components/files/ProcessingStatus'
import { InputField, Segmented } from '@/components/tool-kit/fields'
import { FieldRow, Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob, outputName } from '@/lib/download'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { formatTime } from '../_shared/audio'
import { canvasToBlob } from '../_shared/pdfjs'
import { captureFrame, frameTimes, loadVideo, seekTo, type LoadedVideo } from '../_shared/video'
import { zipBlobs } from '../_shared/zip'

interface Frame {
  time: number
  blob: Blob
  url: string
}

export default function VideoFrameExtractor({ initialFiles, onRun }: ToolComponentProps) {
  const [file, setFile] = useState<File | null>(null)
  const [video, setVideo] = useState<LoadedVideo | null>(null)
  const [mode, setMode] = useState<'count' | 'interval' | 'current'>('count')
  const [value, setValue] = useState(6)
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/jpeg')
  const [frames, setFrames] = useState<Frame[]>([])
  const [state, setState] = useState<ProcessingState>('idle')
  const [message, setMessage] = useState('')

  const clearFrames = () =>
    setFrames((old) => {
      old.forEach((f) => URL.revokeObjectURL(f.url))
      return []
    })
  const open = useCallback(async (files: File[]) => {
    const f = files[0]
    if (!f) return
    try {
      const v = await loadVideo(f)
      setVideo((old) => {
        old?.dispose()
        return v
      })
      setFile(f)
      clearFrames()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo abrir el vídeo')
    }
  }, [])
  useInitialFiles(initialFiles, open)

  const extract = async () => {
    if (!video || !file) return
    setState('processing')
    clearFrames()
    try {
      const times =
        mode === 'current'
          ? [video.video.currentTime]
          : frameTimes(video.duration, mode, value, 120)
      const out: Frame[] = []
      for (const [i, t] of times.entries()) {
        setMessage(`Capturando fotograma ${i + 1} de ${times.length}…`)
        await seekTo(video.video, t)
        const blob = await canvasToBlob(captureFrame(video.video), format, 0.92)
        out.push({ time: t, blob, url: URL.createObjectURL(blob) })
      }
      setFrames(out)
      setState('success')
      setMessage(`${out.length} fotogramas capturados (${video.width}×${video.height}).`)
      onRun()
    } catch (e) {
      setState('error')
      setMessage(e instanceof Error ? e.message : 'No se pudieron extraer los fotogramas')
    }
  }

  const ext = format === 'image/png' ? 'png' : 'jpg'
  const name = (t: number) =>
    outputName(file?.name ?? 'video', `-${t.toFixed(2).replace('.', 's')}`, ext)

  return (
    <ToolStack>
      <FileUploader
        onFiles={(f) => void open(f)}
        multiple={false}
        accept="video/*"
        title="Arrastra un vídeo o haz clic para elegirlo"
        hint="MP4 (H.264), WEBM y, según el navegador, MOV."
      />
      {video && file && (
        <Panel
          title={`${file.name} · ${formatTime(video.duration, 2)} · ${video.width}×${video.height}`}
        >
          <video
            src={video.url}
            controls
            muted
            className="max-h-72 w-full rounded-md bg-black"
            ref={(el) => {
              if (el && el !== video.video) {
                el.ontimeupdate = () => (video.video.currentTime = el.currentTime)
              }
            }}
            aria-label="Vista previa del vídeo"
          />
          <Segmented
            label="Qué capturar"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'count', label: 'N fotogramas repartidos' },
              { value: 'interval', label: 'Cada N segundos' },
              { value: 'current', label: 'El fotograma actual' },
            ]}
          />
          <FieldRow>
            {mode !== 'current' && (
              <InputField
                label={
                  mode === 'count' ? 'Número de fotogramas (máx. 120)' : 'Intervalo (segundos)'
                }
                type="number"
                min={mode === 'count' ? 1 : 0.1}
                step={mode === 'count' ? 1 : 0.1}
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
              />
            )}
            <Segmented
              label="Formato"
              value={format}
              onChange={setFormat}
              options={[
                { value: 'image/jpeg', label: 'JPG' },
                { value: 'image/png', label: 'PNG' },
              ]}
            />
          </FieldRow>
          <Button onClick={() => void extract()} disabled={state === 'processing'}>
            <Camera aria-hidden /> Extraer fotogramas
          </Button>
          <ProcessingStatus state={state} message={message} />
        </Panel>
      )}
      {frames.length > 0 && (
        <Panel
          title={`${frames.length} fotogramas`}
          actions={
            <Button
              size="sm"
              variant="secondary"
              onClick={async () =>
                frames.length === 1 && frames[0]
                  ? downloadBlob(frames[0].blob, name(frames[0].time))
                  : downloadBlob(
                      await zipBlobs(frames.map((f) => ({ name: name(f.time), blob: f.blob }))),
                      outputName(file?.name ?? 'video', '-fotogramas', 'zip'),
                    )
              }
            >
              <Images aria-hidden /> {frames.length === 1 ? 'Descargar' : 'Descargar todo (ZIP)'}
            </Button>
          }
        >
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" data-testid="frames">
            {frames.map((f) => (
              <li key={f.time} className="space-y-1">
                <button
                  type="button"
                  onClick={() => downloadBlob(f.blob, name(f.time))}
                  className="border-border block w-full cursor-pointer overflow-hidden rounded-md border"
                  aria-label={`Descargar fotograma en ${formatTime(f.time, 2)}`}
                >
                  <img src={f.url} alt="" className="w-full" />
                </button>
                <p className="text-muted-foreground text-center text-xs tabular-nums">
                  {formatTime(f.time, 2)}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </ToolStack>
  )
}
