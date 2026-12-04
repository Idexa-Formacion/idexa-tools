import { Download, FileArchive, Search } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { InputField } from '@/components/tool-kit/fields'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/lib/download'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { listZip, extractEntries, MAX_UNZIPPED, type ZipEntryInfo } from './unzip'

export default function ZipExtractor({ initialFiles, onRun }: ToolComponentProps) {
  const [zipFile, setZipFile] = useState<File | null>(null)
  const [entries, setEntries] = useState<ZipEntryInfo[]>([])
  const [data, setData] = useState<Uint8Array | null>(null)
  const [filter, setFilter] = useState('')
  const [busy, setBusy] = useState(false)

  const open = useCallback(
    async (files: File[]) => {
      const f = files[0]
      if (!f) return
      setBusy(true)
      try {
        const bytes = new Uint8Array(await f.arrayBuffer())
        const list = listZip(bytes)
        const total = list.reduce((n, e) => n + e.size, 0)
        if (total > MAX_UNZIPPED)
          throw new Error(
            `El contenido descomprimido ocuparía ${formatBytes(total)} (máximo ${formatBytes(MAX_UNZIPPED)}). Podría ser una «bomba ZIP».`,
          )
        setZipFile(f)
        setEntries(list)
        setData(bytes)
        onRun()
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'No se pudo abrir el ZIP')
      } finally {
        setBusy(false)
      }
    },
    [onRun],
  )
  useInitialFiles(initialFiles, open)

  const visible = useMemo(
    () =>
      entries.filter((e) => !e.directory && e.name.toLowerCase().includes(filter.toLowerCase())),
    [entries, filter],
  )

  const download = async (names: string[]) => {
    if (!data) return
    try {
      const out = await extractEntries(data, names)
      for (const [name, bytes] of Object.entries(out))
        downloadBlob(new Blob([bytes as BlobPart]), name.split('/').pop() || 'archivo')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo extraer')
    }
  }

  return (
    <ToolStack>
      <FileUploader
        onFiles={(f) => void open(f)}
        multiple={false}
        accept=".zip,application/zip"
        title={busy ? 'Leyendo…' : 'Arrastra un archivo ZIP o haz clic para abrirlo'}
        hint="Se descomprime en tu navegador. No se admiten ZIP cifrados."
      />
      {zipFile && (
        <Panel
          title={
            <span className="flex items-center gap-2">
              <FileArchive className="size-4" aria-hidden />
              {zipFile.name}
            </span>
          }
          actions={
            <span className="text-muted-foreground text-xs">
              {entries.filter((e) => !e.directory).length} archivos ·{' '}
              {formatBytes(entries.reduce((n, e) => n + e.size, 0))} descomprimidos
            </span>
          }
          bodyClassName="p-0"
        >
          <div className="border-border flex flex-wrap items-end gap-3 border-b p-4">
            <div className="relative min-w-56 flex-1">
              <Search
                className="text-muted-foreground pointer-events-none absolute bottom-2.5 left-3 size-4"
                aria-hidden
              />
              <InputField
                label="Buscar en el ZIP"
                srOnlyLabel
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Buscar archivos…"
                className="[&_input]:pl-9"
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              disabled={visible.length === 0}
              onClick={() => void download(visible.map((e) => e.name))}
            >
              <Download aria-hidden /> Descargar {visible.length} archivos
            </Button>
          </div>
          <ul className="divide-border max-h-96 divide-y overflow-y-auto">
            {visible.map((e) => (
              <li
                key={e.name}
                className="flex items-center gap-3 px-4 py-2 text-sm"
                data-testid="unzip-entry"
              >
                <span className="min-w-0 flex-1 truncate font-mono text-[13px]" title={e.name}>
                  {e.name}
                </span>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {formatBytes(e.size)}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Descargar ${e.name}`}
                  onClick={() => void download([e.name])}
                >
                  <Download aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </ToolStack>
  )
}
