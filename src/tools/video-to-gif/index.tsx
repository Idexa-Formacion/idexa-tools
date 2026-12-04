import { Download, Film } from 'lucide-react'
import { applyPalette, GIFEncoder, quantize } from 'gifenc'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { ProcessingStatus, type ProcessingState } from '@/components/files/ProcessingStatus'
import { InputField, RangeField } from '@/components/tool-kit/fields'
import { FieldRow, Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob, outputName } from '@/lib/download'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { useObjectUrl } from '@/lib/useObjectUrl'
import { formatTime } from '../_shared/audio'
import { captureFrame, loadVideo, seekTo, type LoadedVideo } from '../_shared/video'

const MAX_GIF_SECONDS = 15
/** Límite de píxeles totales (ancho × alto × fotogramas) para no agotar la memoria. */
const MAX_GIF_PIXELS = 60_000_000

export default function VideoToGif({ initialFiles, onRun }: ToolComponentProps) {
  const [file, setFile] = useState<File | null>(null)
  const [video, setVideo] = useState<LoadedVideo | null>(null)
  const [start, setStart] = useState(0)
  const [length, setLength] = useState(3)
  const [fps, setFps] = useState(10)
  const [width, setWidth] = useState(480)
  const [gif, setGif] = useState<Blob | null>(null)
  const [state, setState] = useState<ProcessingState>('idle')
  const [message, setMessage] = useState('')
  const gifUrl = useObjectUrl(gif)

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
      setStart(0)
      setLength(Math.min(3, Math.floor(v.duration * 10) / 10))
      setWidth(Math.min(480, v.width))
      setGif(null)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo abrir el vídeo')
    }
  }, [])
  useInitialFiles(initialFiles, open)
  useEffect(() => () => video?.dispose(), [video])

  const frames = Math.max(1, Math.round(length * fps))
  const height = video ? Math.round((video.height * width) / video.width) : 0
  const tooBig = width * height * frames > MAX_GIF_PIXELS

  const convert = async () => {
    if (!video || !file || tooBig) return
    setState('processing')
    setGif(null)
    try {
      const enc = GIFEncoder()
      const canvas = document.createElement('canvas')
      const delay = Math.round(1000 / fps)
      for (let i = 0; i < frames; i++) {
        setMessage(`Fotograma ${i + 1} de ${frames}…`)
        await seekTo(video.video, start + i / fps)
        const c = captureFrame(video.video, width, canvas)
        const data = c
          .getContext('2d', { willReadFrequently: true })
          ?.getImageData(0, 0, c.width, c.height).data
        if (!data) throw new Error('No se pudo leer el fotograma')
        const palette = quantize(data, 256)
        enc.writeFrame(applyPalette(data, palette), c.width, c.height, {
          palette,
          delay,
          repeat: 0,
        })
      }
      enc.finish()
      const out = new Blob([enc.bytes() as BlobPart], { type: 'image/gif' })
      setGif(out)
      setState('success')
      setMessage(`GIF de ${frames} fotogramas · ${width}×${height} · ${formatBytes(out.size)}`)
      onRun()
    } catch (e) {
      setState('error')
      setMessage(e instanceof Error ? e.message : 'No se pudo crear el GIF')
    }
  }

  return (
    <ToolStack>
      <FileUploader
        onFiles={(f) => void open(f)}
        multiple={false}
        accept="video/*"
        title="Arrastra un vídeo o haz clic para elegirlo"
        hint={`Fragmentos de hasta ${MAX_GIF_SECONDS} segundos. Todo se procesa en tu navegador.`}
      />
      {video && file && (
        <Panel
          title={`${file.name} · ${formatTime(video.duration, 2)} · ${video.width}×${video.height}`}
        >
          <FieldRow>
            <RangeField
              label="Inicio"
              value={start}
              min={0}
              max={Math.max(0, video.duration - 0.1)}
              step={0.1}
              onChange={(v) => setStart(v)}
              format={(v) => formatTime(v)}
            />
            <RangeField
              label="Duración"
              value={length}
              min={0.5}
              max={Math.min(MAX_GIF_SECONDS, Math.max(0.5, video.duration - start))}
              step={0.1}
              onChange={setLength}
              format={(v) => `${v.toFixed(1)} s`}
            />
            <RangeField
              label="Fotogramas por segundo"
              value={fps}
              min={4}
              max={20}
              onChange={setFps}
              format={(v) => `${v} fps`}
            />
            <InputField
              label="Ancho (px)"
              type="number"
              min={80}
              max={Math.min(800, video.width)}
              value={width}
              onChange={(e) =>
                setWidth(Math.max(80, Math.min(Number(e.target.value) || 80, 800, video.width)))
              }
              hint={`Alto: ${height} px · ${frames} fotogramas`}
            />
          </FieldRow>
          {tooBig && (
            <p role="alert" className="text-destructive text-sm">
              Demasiados píxeles para un GIF en el navegador: reduce el ancho, la duración o los
              fps.
            </p>
          )}
          <Button onClick={() => void convert()} disabled={state === 'processing' || tooBig}>
            <Film aria-hidden /> Crear GIF
          </Button>
          <ProcessingStatus state={state} message={message} />
        </Panel>
      )}
      {gif && gifUrl && (
        <Panel
          title="Resultado"
          actions={
            <Button
              size="sm"
              onClick={() => downloadBlob(gif, outputName(file?.name ?? 'video', '', 'gif'))}
            >
              <Download aria-hidden /> Descargar GIF
            </Button>
          }
        >
          <img
            src={gifUrl}
            alt="GIF generado"
            className="mx-auto max-h-80 rounded-md"
            data-testid="gif-preview"
          />
        </Panel>
      )}
    </ToolStack>
  )
}
