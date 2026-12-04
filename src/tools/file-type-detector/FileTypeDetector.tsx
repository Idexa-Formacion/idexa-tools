import { AlertTriangle, CheckCircle2, Copy, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { DownloadButton } from '@/components/files/DownloadButton'
import { FileUploader } from '@/components/files/FileUploader'
import { ProcessingStatus, type ProcessingState } from '@/components/files/ProcessingStatus'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatBytes, pluralize } from '@/lib/format'
import { analyzeFile, buildReport, type FileReport } from './analyze'

const METHOD = {
  signature: 'Firma binaria',
  content: 'Contenido',
  extension: 'Solo extensión',
  none: 'No identificado',
}

export default function FileTypeDetector({ initialFiles, onRun }: ToolComponentProps) {
  const [reports, setReports] = useState<FileReport[]>([])
  const [state, setState] = useState<ProcessingState>('idle')
  const [message, setMessage] = useState('')
  const startedWithInitial = useRef(false)

  const run = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return
      setState('processing')
      setMessage(`Analizando ${pluralize(files.length, 'archivo', 'archivos')}…`)
      try {
        const result = await Promise.all(files.map(analyzeFile))
        setReports(result)
        setState('success')
        setMessage(
          `${pluralize(result.length, 'archivo analizado', 'archivos analizados')} en tu navegador.`,
        )
        onRun()
      } catch (error) {
        setState('error')
        setMessage(error instanceof Error ? error.message : 'No se pudieron leer los archivos.')
      }
    },
    [onRun],
  )

  // Archivos recibidos desde Universal Drop: el usuario eligió explícitamente esta herramienta.
  useEffect(() => {
    if (initialFiles.length > 0 && !startedWithInitial.current) {
      startedWithInitial.current = true
      void run(initialFiles)
    }
  }, [initialFiles, run])

  const report = () => buildReport(reports)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report())
      toast.success('Informe copiado al portapapeles')
    } catch {
      toast.error('No se pudo copiar al portapapeles')
    }
  }

  const reset = () => {
    setReports([])
    setState('idle')
    setMessage('')
  }

  return (
    <div className="space-y-4">
      <FileUploader
        onFiles={(files) => void run(files)}
        title="Arrastra archivos o haz clic para analizarlos"
        hint="Solo se leen los primeros 4 KB de cada archivo. No se sube nada."
      />
      <ProcessingStatus state={state} message={message} />

      {reports.length > 0 && (
        <div className="border-border bg-surface overflow-hidden rounded-lg border shadow-xs">
          <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
            <h2 className="text-foreground text-sm font-semibold">Resultados</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={reset}>
                <RotateCcw aria-hidden />
                Limpiar
              </Button>
              <Button variant="secondary" size="sm" onClick={() => void copy()}>
                <Copy aria-hidden />
                Copiar JSON
              </Button>
              <DownloadButton
                size="sm"
                label="Descargar JSON"
                filename="informe-tipos-de-archivo.json"
                getBlob={() => new Blob([report()], { type: 'application/json' })}
              />
            </div>
          </div>
          <ul className="divide-border divide-y" aria-label="Archivos analizados">
            {reports.map((r, i) => (
              <li
                key={`${r.name}-${i}`}
                className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto]"
              >
                <div className="min-w-0 space-y-1.5">
                  <p className="text-foreground truncate text-sm font-medium" title={r.name}>
                    {r.name}
                  </p>
                  <p className="text-foreground text-sm" data-testid="detected-label">
                    {r.label}
                    <span className="text-muted-foreground"> · {r.mime}</span>
                  </p>
                  <dl className="text-muted-foreground grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
                    <dt>Tamaño</dt>
                    <dd>{formatBytes(r.size)}</dd>
                    <dt>MIME declarado</dt>
                    <dd>{r.declaredMime || '—'}</dd>
                    <dt>Primeros bytes</dt>
                    <dd className="font-mono break-all">{r.headHex || '(vacío)'}</dd>
                  </dl>
                </div>
                <div className="flex flex-wrap items-start gap-1.5 sm:flex-col sm:items-end">
                  <Badge variant={r.method === 'signature' ? 'primary' : 'neutral'}>
                    {METHOD[r.method]}
                  </Badge>
                  {r.format &&
                    (r.extensionMismatch ? (
                      <Badge variant="warning">
                        <AlertTriangle aria-hidden />
                        Extensión incoherente
                      </Badge>
                    ) : (
                      <Badge variant="success">
                        <CheckCircle2 aria-hidden />
                        Extensión coherente
                      </Badge>
                    ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
