import { FileUploader } from '@/components/files/FileUploader'
import { formatBytes } from '@/lib/format'
import { MAX_PDF_FILE } from './pdf'

export function PdfDrop({
  onFiles,
  busy,
  multiple = false,
  title,
}: {
  onFiles: (f: File[]) => void
  busy?: boolean
  multiple?: boolean
  title?: string
}) {
  return (
    <FileUploader
      onFiles={onFiles}
      multiple={multiple}
      accept="application/pdf,.pdf"
      title={
        busy
          ? 'Abriendo PDF…'
          : (title ??
            (multiple
              ? 'Arrastra archivos PDF o haz clic para elegirlos'
              : 'Arrastra un PDF o haz clic para elegirlo'))
      }
      hint={`Hasta ${formatBytes(MAX_PDF_FILE)}. El documento se procesa en tu navegador: no se sube.`}
    />
  )
}
