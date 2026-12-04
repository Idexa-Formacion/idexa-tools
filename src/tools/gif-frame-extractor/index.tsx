import { decompressFrames, parseGIF } from 'gifuct-js'
import { Images } from 'lucide-react'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { Button } from '@/components/ui/button'
import { downloadBlob, outputName } from '@/lib/download'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { composeGifFrames } from '../_shared/gif'
import { canvasToBlob } from '../_shared/pdfjs'
import { zipBlobs } from '../_shared/zip'

interface Frame {
  blob: Blob
  url: string
  delay: number
}
const MAX_FRAMES = 500

export default function GifFrameExtractor({ initialFiles, onRun }: ToolComponentProps) {
  const [file, setFile] = useState<File | null>(null)
  const [dims, setDims] = useState({ w: 0, h: 0 })
  const [frames, setFrames] = useState<Frame[]>([])
  const [busy, setBusy] = useState(false)

  const open = useCallback(
    async (files: File[]) => {
      const f = files[0]
      if (!f) return
      setBusy(true)
      try {
        const gif = parseGIF(await f.arrayBuffer())
        const { width, height } = gif.lsd
        const parsed = decompressFrames(gif, true)
        if (parsed.length === 0) throw new Error('El GIF no contiene fotogramas')
        if (parsed.length > MAX_FRAMES)
          throw new Error(`El GIF tiene más de ${MAX_FRAMES} fotogramas.`)
        const composed = composeGifFrames(parsed, width, height)
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('No se pudo crear el lienzo')
        const out: Frame[] = []
        for (const fr of composed) {
          ctx.putImageData(new ImageData(new Uint8ClampedArray(fr.rgba), width, height), 0, 0)
          const blob = await canvasToBlob(canvas, 'image/png')
          out.push({ blob, url: URL.createObjectURL(blob), delay: fr.delay })
        }
        setFrames((old) => {
          old.forEach((x) => URL.revokeObjectURL(x.url))
          return out
        })
        setDims({ w: width, h: height })
        setFile(f)
        onRun()
      } catch (e) {
        toast.error(
          e instanceof Error && !e.message.includes('undefined')
            ? e.message
            : 'No se pudo leer el GIF: archivo dañado o no es un GIF.',
        )
      } finally {
        setBusy(false)
      }
    },
    [onRun],
  )
  useInitialFiles(initialFiles, open)
  const pad = String(frames.length).length
  const name = (i: number) =>
    outputName(file?.name ?? 'animacion', `-${String(i + 1).padStart(pad, '0')}`, 'png')
  const total = frames.reduce((n, f) => n + f.delay, 0)

  return (
    <ToolStack>
      <FileUploader
        onFiles={(f) => void open(f)}
        multiple={false}
        accept="image/gif,.gif"
        title={busy ? 'Decodificando…' : 'Arrastra un GIF animado o haz clic para elegirlo'}
      />
      {file && frames.length > 0 && (
        <>
          <StatGrid
            stats={[
              { label: 'Fotogramas', value: frames.length },
              { label: 'Dimensiones', value: `${dims.w}×${dims.h}` },
              {
                label: 'Duración',
                value: `${(total / 1000).toLocaleString('es-ES', { maximumFractionDigits: 2 })} s`,
              },
              { label: 'Tamaño', value: formatBytes(file.size) },
            ]}
          />
          <Panel
            title="Fotogramas"
            actions={
              <Button
                size="sm"
                variant="secondary"
                onClick={async () =>
                  downloadBlob(
                    await zipBlobs(frames.map((f, i) => ({ name: name(i), blob: f.blob }))),
                    outputName(file.name, '-fotogramas', 'zip'),
                  )
                }
              >
                <Images aria-hidden /> Descargar todo (ZIP)
              </Button>
            }
          >
            <ul
              className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6"
              data-testid="gif-frames"
            >
              {frames.map((f, i) => (
                <li key={f.url} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => downloadBlob(f.blob, name(i))}
                    className="border-border block w-full cursor-pointer overflow-hidden rounded-md border bg-[repeating-conic-gradient(var(--surface-2)_0%_25%,transparent_0%_50%)] bg-[length:12px_12px]"
                    aria-label={`Descargar fotograma ${i + 1}`}
                  >
                    <img src={f.url} alt="" className="w-full [image-rendering:pixelated]" />
                  </button>
                  <p className="text-muted-foreground text-center text-xs tabular-nums">
                    {i + 1} · {f.delay} ms
                  </p>
                </li>
              ))}
            </ul>
          </Panel>
        </>
      )}
    </ToolStack>
  )
}
