import { Download, Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { InputField, RangeField } from '@/components/tool-kit/fields'
import { FieldRow, Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob, outputName } from '@/lib/download'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { bufferChannels, decodeAudio, encodeWav, formatTime, sliceChannels } from '../_shared/audio'
import { Waveform } from '../_shared/Waveform'

export default function AudioTrimmer({ initialFiles, onRun }: ToolComponentProps) {
  const [file, setFile] = useState<File | null>(null)
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null)
  const [start, setStart] = useState(0)
  const [end, setEnd] = useState(0)
  const [fadeIn, setFadeIn] = useState(0)
  const [fadeOut, setFadeOut] = useState(0)
  const [playing, setPlaying] = useState(false)
  const player = useRef<{ ctx: AudioContext; src: AudioBufferSourceNode } | null>(null)

  const stop = useCallback(() => {
    player.current?.src.stop()
    void player.current?.ctx.close()
    player.current = null
    setPlaying(false)
  }, [])
  useEffect(() => stop, [stop])

  const open = useCallback(
    async (files: File[]) => {
      const f = files[0]
      if (!f) return
      try {
        const b = await decodeAudio(f)
        stop()
        setFile(f)
        setBuffer(b)
        setStart(0)
        setEnd(Math.round(b.duration * 10) / 10)
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'No se pudo abrir el audio')
      }
    },
    [stop],
  )
  useInitialFiles(initialFiles, open)

  const play = () => {
    if (!buffer) return
    if (playing) return stop()
    const ctx = new AudioContext()
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.connect(ctx.destination)
    src.onended = () => setPlaying(false)
    src.start(0, start, Math.max(0.01, end - start))
    player.current = { ctx, src }
    setPlaying(true)
  }

  const exportWav = () => {
    if (!buffer || !file) return
    const channels = sliceChannels(
      bufferChannels(buffer),
      buffer.sampleRate,
      start,
      end,
      fadeIn,
      fadeOut,
    )
    const wav = encodeWav(channels, buffer.sampleRate)
    downloadBlob(
      new Blob([wav as BlobPart], { type: 'audio/wav' }),
      outputName(file.name, '-recorte', 'wav'),
    )
    toast.success(`Recorte de ${formatTime(end - start, 2)} exportado (${formatBytes(wav.length)})`)
    onRun()
  }

  if (!buffer || !file)
    return (
      <ToolStack>
        <FileUploader
          onFiles={(f) => void open(f)}
          multiple={false}
          accept="audio/*"
          title="Arrastra un archivo de audio o haz clic para elegirlo"
        />
      </ToolStack>
    )
  const dur = buffer.duration
  const valid = end > start
  return (
    <ToolStack>
      <Panel
        title={`${file.name} · ${formatTime(dur, 2)}`}
        actions={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              stop()
              setBuffer(null)
              setFile(null)
            }}
          >
            Otro archivo
          </Button>
        }
      >
        <Waveform buffer={buffer} selection={{ start, end }} />
        <FieldRow>
          <RangeField
            label="Inicio"
            value={start}
            min={0}
            max={dur}
            step={0.1}
            onChange={(v) => setStart(Math.min(v, end - 0.1))}
            format={(v) => formatTime(v)}
          />
          <RangeField
            label="Fin"
            value={end}
            min={0}
            max={dur}
            step={0.1}
            onChange={(v) => setEnd(Math.max(v, start + 0.1))}
            format={(v) => formatTime(v)}
          />
          <InputField
            label="Inicio exacto (s)"
            type="number"
            min={0}
            max={dur}
            step={0.01}
            value={start}
            onChange={(e) => setStart(Math.max(0, Math.min(Number(e.target.value), dur)))}
          />
          <InputField
            label="Fin exacto (s)"
            type="number"
            min={0}
            max={dur}
            step={0.01}
            value={end}
            onChange={(e) => setEnd(Math.max(0, Math.min(Number(e.target.value), dur)))}
          />
          <RangeField
            label="Fundido de entrada"
            value={fadeIn}
            min={0}
            max={5}
            step={0.1}
            onChange={setFadeIn}
            format={(v) => `${v.toFixed(1)} s`}
          />
          <RangeField
            label="Fundido de salida"
            value={fadeOut}
            min={0}
            max={5}
            step={0.1}
            onChange={setFadeOut}
            format={(v) => `${v.toFixed(1)} s`}
          />
        </FieldRow>
        <p className="text-muted-foreground text-sm" data-testid="trim-summary">
          Selección: {formatTime(start, 2)} – {formatTime(end, 2)} (
          {formatTime(Math.max(0, end - start), 2)})
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={play} disabled={!valid}>
            {playing ? <Pause aria-hidden /> : <Play aria-hidden />}{' '}
            {playing ? 'Detener' : 'Escuchar selección'}
          </Button>
          <Button onClick={exportWav} disabled={!valid}>
            <Download aria-hidden /> Exportar WAV
          </Button>
        </div>
        <p className="text-muted-foreground text-xs">
          Se exporta en WAV (sin pérdida, 16 bits). Los navegadores no incluyen un codificador MP3.
        </p>
      </Panel>
    </ToolStack>
  )
}
