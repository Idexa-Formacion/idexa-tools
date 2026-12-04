import exifr from 'exifr'
import { EyeOff, MapPin, ShieldAlert } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { StatGrid } from '@/components/tool-kit/StatGrid'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useFileHandoff } from '@/features/drop/store'
import { detectFile } from '@/features/files/detect'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { useObjectUrl } from '@/lib/useObjectUrl'
import { decodeImage } from '../_shared/image'
import { groupMetadata, privacyFlags, type MetadataGroup } from './metadata'

interface Report {
  file: File
  width: number
  height: number
  format: string
  groups: MetadataGroup[]
  flags: string[]
  gps?: { latitude: number; longitude: number }
  raw: Record<string, unknown>
}

export default function ImageMetadataViewer({ initialFiles, onRun }: ToolComponentProps) {
  const [report, setReport] = useState<Report | null>(null)
  const [busy, setBusy] = useState(false)
  const url = useObjectUrl(report?.file)
  const handOff = useFileHandoff((s) => s.handOff)
  const navigate = useNavigate()

  const analyze = useCallback(
    async (files: File[]) => {
      const file = files[0]
      if (!file) return
      setBusy(true)
      try {
        const [img, detection, raw] = await Promise.all([
          decodeImage(file),
          detectFile(file),
          exifr
            .parse(file, {
              tiff: true,
              exif: true,
              gps: true,
              iptc: true,
              xmp: true,
              icc: true,
              ifd1: false,
              interop: false,
              mergeOutput: false,
              translateValues: true,
              reviveValues: true,
            })
            .catch(() => undefined) as Promise<Record<string, unknown> | undefined>,
        ])
        img.close()
        const data = raw ?? {}
        const gps = await exifr.gps(file).catch(() => undefined)
        setReport({
          file,
          width: img.width,
          height: img.height,
          format: detection.label,
          groups: groupMetadata(data),
          flags: privacyFlags(data),
          ...(gps && Number.isFinite(gps.latitude)
            ? { gps: { latitude: gps.latitude, longitude: gps.longitude } }
            : {}),
          raw: data,
        })
        onRun()
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'No se pudo leer la imagen')
      } finally {
        setBusy(false)
      }
    },
    [onRun],
  )
  useInitialFiles(initialFiles, analyze)

  const removeMetadata = () => {
    if (!report) return
    handOff('exif-remover', [report.file])
    navigate('/tools/exif-remover')
  }

  return (
    <ToolStack>
      <FileUploader
        onFiles={(f) => void analyze(f)}
        multiple={false}
        accept="image/*"
        title={busy ? 'Analizando…' : 'Arrastra una foto o haz clic para ver sus metadatos'}
        hint="JPG, PNG, WEBP, AVIF, HEIC (solo metadatos) y TIFF. La imagen no se sube."
      />
      {report && (
        <>
          <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
            <Panel bodyClassName="p-2">
              {url && (
                <img
                  src={url}
                  alt={`Vista previa de ${report.file.name}`}
                  className="w-full rounded-md object-contain"
                />
              )}
            </Panel>
            <div className="space-y-4">
              <StatGrid
                stats={[
                  { label: 'Dimensiones', value: `${report.width}×${report.height}` },
                  {
                    label: 'Megapíxeles',
                    value: ((report.width * report.height) / 1e6).toLocaleString('es-ES', {
                      maximumFractionDigits: 1,
                    }),
                  },
                  { label: 'Tamaño', value: formatBytes(report.file.size) },
                  { label: 'Formato', value: report.format.replace('Imagen ', '') },
                ]}
              />
              {report.flags.length > 0 ? (
                <div
                  className="border-accent/40 bg-warning-soft text-warning-foreground flex flex-wrap items-center gap-2 rounded-lg border p-3 text-sm"
                  data-testid="privacy-flags"
                >
                  <ShieldAlert className="size-4 shrink-0" aria-hidden />
                  <span className="font-medium">Esta imagen revela:</span>
                  {report.flags.map((f) => (
                    <Badge key={f} variant="warning" className="bg-surface/60">
                      {f}
                    </Badge>
                  ))}
                  <Button
                    size="sm"
                    variant="secondary"
                    className="ml-auto"
                    onClick={removeMetadata}
                  >
                    <EyeOff aria-hidden /> Eliminar metadatos
                  </Button>
                </div>
              ) : (
                <p className="bg-success-soft text-success rounded-lg p-3 text-sm">
                  No se han encontrado datos personales en los metadatos.
                </p>
              )}
              {report.gps && (
                <p className="flex flex-wrap items-center gap-2 text-sm" data-testid="gps">
                  <MapPin className="text-primary size-4" aria-hidden />
                  <span className="font-mono">
                    {report.gps.latitude.toFixed(6)}, {report.gps.longitude.toFixed(6)}
                  </span>
                  <a
                    className="text-primary hover:underline"
                    href={`https://www.openstreetmap.org/?mlat=${report.gps.latitude}&mlon=${report.gps.longitude}#map=16/${report.gps.latitude}/${report.gps.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver en OpenStreetMap (sitio externo)
                  </a>
                </p>
              )}
            </div>
          </div>
          {report.groups.length === 0 ? (
            <Panel>
              <p className="text-muted-foreground text-sm">
                La imagen no contiene metadatos EXIF, IPTC ni XMP.
              </p>
            </Panel>
          ) : (
            report.groups.map((g) => (
              <Panel key={g.id} title={g.label} bodyClassName="p-0">
                <dl className="divide-border divide-y text-sm">
                  {g.entries.map(([k, v]) => (
                    <div key={k} className="grid gap-1 px-4 py-2 sm:grid-cols-[14rem_1fr]">
                      <dt className="text-muted-foreground font-mono text-xs">{k}</dt>
                      <dd className="break-words">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Panel>
            ))
          )}
          <Panel>
            <OutputField
              label="Informe JSON"
              value={JSON.stringify(
                {
                  archivo: report.file.name,
                  ancho: report.width,
                  alto: report.height,
                  metadatos: report.raw,
                },
                (_, v) => (v instanceof Uint8Array ? `${v.length} bytes` : v),
                2,
              )}
              filename="metadatos.json"
              mime="application/json"
              rows={6}
            />
          </Panel>
        </>
      )}
    </ToolStack>
  )
}
