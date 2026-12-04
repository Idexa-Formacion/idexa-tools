import { Download } from 'lucide-react'
import { Button, type ButtonProps } from '@/components/ui/button'

interface DownloadButtonProps extends Omit<ButtonProps, 'onClick'> {
  /** Genera el contenido bajo demanda, en el momento de descargar. */
  getBlob: () => Blob | Promise<Blob>
  filename: string
  label?: string
}

/** Descarga un Blob generado localmente y revoca el Object URL inmediatamente después. */
export function DownloadButton({
  getBlob,
  filename,
  label = 'Descargar',
  ...props
}: DownloadButtonProps) {
  const onClick = async () => {
    const blob = await getBlob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  return (
    <Button variant="secondary" onClick={onClick} {...props}>
      <Download aria-hidden />
      {label}
    </Button>
  )
}
