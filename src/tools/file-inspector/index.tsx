import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { InputField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { detectFile, type DetectionResult } from '@/features/files/detect'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { hexRows, parseOffset } from './hex'

const PAGE = 1024

export default function FileInspector({ initialFiles, onRun }: ToolComponentProps) {
  const [file, setFile] = useState<File | null>(null)
  const [detection, setDetection] = useState<DetectionResult | null>(null)
  const [offset, setOffset] = useState(0)
  const [bytes, setBytes] = useState<Uint8Array>(new Uint8Array())
  const [goto, setGoto] = useState('')

  const open = useCallback(
    async (files: File[]) => {
      const f = files[0]
      if (!f) return
      setFile(f)
      setOffset(0)
      setDetection(await detectFile(f))
      onRun()
    },
    [onRun],
  )
  useInitialFiles(initialFiles, open)

  useEffect(() => {
    if (!file) return
    let cancelled = false
    void file
      .slice(offset, offset + PAGE)
      .arrayBuffer()
      .then((b) => {
        if (!cancelled) setBytes(new Uint8Array(b))
      })
    return () => {
      cancelled = true
    }
  }, [file, offset])

  const rows = useMemo(() => hexRows(bytes, offset), [bytes, offset])
  const size = file?.size ?? 0
  const pages = Math.max(1, Math.ceil(size / PAGE))
  const page = Math.floor(offset / PAGE) + 1

  return (
    <ToolStack>
      <FileUploader
        onFiles={(f) => void open(f)}
        multiple={false}
        title="Arrastra cualquier archivo para ver sus bytes"
        hint="Se lee por páginas de 1 KB: funciona con archivos muy grandes."
      />
      {file && (
        <Panel
          title={`${file.name} · ${formatBytes(size)}${detection ? ` · ${detection.label}` : ''}`}
          actions={
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Página anterior"
                disabled={offset === 0}
                onClick={() => setOffset((o) => Math.max(0, o - PAGE))}
              >
                <ChevronLeft aria-hidden />
              </Button>
              <span className="text-muted-foreground text-xs tabular-nums" aria-live="polite">
                Página {page} de {pages}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Página siguiente"
                disabled={offset + PAGE >= size}
                onClick={() => setOffset((o) => o + PAGE)}
              >
                <ChevronRight aria-hidden />
              </Button>
            </div>
          }
        >
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              const o = parseOffset(goto)
              if (o !== null && o < size) setOffset(Math.floor(o / 16) * 16)
            }}
          >
            <InputField
              label="Ir a la posición (decimal o 0x…)"
              mono
              value={goto}
              onChange={(e) => setGoto(e.target.value)}
              className="w-64"
            />
            <Button type="submit" variant="secondary">
              Ir
            </Button>
          </form>
          <div className="border-border bg-surface-2/40 overflow-x-auto rounded-md border">
            <table className="w-full font-mono text-[12px] leading-5" data-testid="hex-table">
              <caption className="sr-only">Volcado hexadecimal desde la posición {offset}</caption>
              <thead className="text-muted-foreground">
                <tr>
                  <th scope="col" className="px-3 py-1 text-left font-normal">
                    Posición
                  </th>
                  <th scope="col" className="px-3 py-1 text-left font-normal">
                    Hexadecimal
                  </th>
                  <th scope="col" className="px-3 py-1 text-left font-normal">
                    Texto
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.offset} className="hover:bg-surface-2">
                    <td className="text-muted-foreground px-3">
                      {r.offset.toString(16).padStart(8, '0').toUpperCase()}
                    </td>
                    <td className="px-3 whitespace-pre">
                      {r.hex.map((h, i) => (i === 8 ? ` ${h}` : h)).join(' ')}
                    </td>
                    <td className="px-3 whitespace-pre">{r.ascii}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </ToolStack>
  )
}
