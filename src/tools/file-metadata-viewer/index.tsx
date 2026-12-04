import { Hash } from 'lucide-react'
import { useCallback, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { detectFile, type DetectionResult } from '@/features/files/detect'
import { formatBytes } from '@/lib/format'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { decodeImage } from '../_shared/image'
import { digest } from '../hash-generator/hash'
import { formatSeconds, probeMedia } from './media'

interface Info {
  file: File
  detection: DetectionResult
  extra: [string, string][]
  sha256?: string
}

const METHOD = {
  signature: 'firma binaria',
  content: 'contenido',
  extension: 'extensión',
  none: '—',
}

export default function FileMetadataViewer({ initialFiles, onRun }: ToolComponentProps) {
  const [infos, setInfos] = useState<Info[]>([])
  const analyze = useCallback(
    async (files: File[]) => {
      const out: Info[] = []
      for (const file of files.slice(0, 50)) {
        const detection = await detectFile(file)
        const extra: [string, string][] = []
        if (detection.kind === 'image') {
          try {
            const img = await decodeImage(file)
            extra.push(['Dimensiones', `${img.width}×${img.height} px`])
            img.close()
          } catch {
            /* formato no decodificable */
          }
        }
        if (detection.kind === 'audio' || detection.kind === 'video') {
          const m = await probeMedia(new File([file], file.name, { type: detection.mime }))
          if (m) {
            extra.push(['Duración', formatSeconds(m.duration)])
            if (m.width) extra.push(['Resolución', `${m.width}×${m.height} px`])
          }
        }
        out.push({ file, detection, extra })
      }
      setInfos(out)
      onRun()
    },
    [onRun],
  )
  useInitialFiles(initialFiles, analyze)

  const computeHash = async (i: number) => {
    const info = infos[i]
    if (!info) return
    const h = await digest('SHA-256', await info.file.arrayBuffer())
    setInfos((all) => all.map((x, j) => (j === i ? { ...x, sha256: h } : x)))
  }

  const json = JSON.stringify(
    infos.map((i) => ({
      nombre: i.file.name,
      tamaño: i.file.size,
      tipoDeclarado: i.file.type || null,
      tipoDetectado: i.detection.mime,
      formato: i.detection.label,
      modificado: new Date(i.file.lastModified).toISOString(),
      ...Object.fromEntries(i.extra),
      ...(i.sha256 ? { sha256: i.sha256 } : {}),
    })),
    null,
    2,
  )

  return (
    <ToolStack>
      <FileUploader
        onFiles={(f) => void analyze(f)}
        title="Arrastra uno o varios archivos"
        hint="Nombre, tamaño, tipo real, fecha, dimensiones y duración. Nada se sube."
      />
      {infos.map((info, i) => (
        <Panel
          key={`${info.file.name}-${i}`}
          title={info.file.name}
          actions={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void computeHash(i)}
              disabled={!!info.sha256}
            >
              <Hash aria-hidden /> SHA-256
            </Button>
          }
          bodyClassName="p-0"
        >
          <dl className="divide-border divide-y text-sm" data-testid="file-meta">
            {(
              [
                [
                  'Tamaño',
                  `${formatBytes(info.file.size)} (${info.file.size.toLocaleString('es-ES')} bytes)`,
                ],
                [
                  'Formato real',
                  `${info.detection.label} · detectado por ${METHOD[info.detection.method]}`,
                ],
                ['Tipo MIME declarado', info.file.type || '—'],
                [
                  'Extensión',
                  info.detection.extension
                    ? `.${info.detection.extension}${info.detection.extensionMismatch ? ' (no coincide con el contenido)' : ''}`
                    : '—',
                ],
                ['Última modificación', new Date(info.file.lastModified).toLocaleString('es-ES')],
                ...info.extra,
                ...(info.sha256 ? [['SHA-256', info.sha256] as [string, string]] : []),
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="grid gap-1 px-4 py-2 sm:grid-cols-[12rem_1fr]">
                <dt className="text-muted-foreground text-xs">{k}</dt>
                <dd className="font-mono text-[13px] break-all">{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      ))}
      {infos.length > 0 && (
        <Panel>
          <OutputField
            label="Informe JSON"
            value={json}
            filename="metadatos-archivos.json"
            mime="application/json"
            rows={6}
          />
        </Panel>
      )}
    </ToolStack>
  )
}
