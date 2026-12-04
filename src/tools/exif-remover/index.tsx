import type { ToolComponentProps } from '@/catalog/types'
import { detectFile } from '@/features/files/detect'
import { outputName } from '@/lib/download'
import { ImageBatch } from '../_shared/ImageBatch'
import { stripMetadata } from '../_shared/metadata-strip'

const ORIENTATION_NOTE = 'Se ha conservado solo la orientación para que la foto no aparezca girada.'

export default function ExifRemover({ initialFiles, onRun }: ToolComponentProps) {
  return (
    <ImageBatch
      accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
      process={async (file) => {
        const d = await detectFile(file)
        if (d.format !== 'jpg' && d.format !== 'png' && d.format !== 'webp')
          throw new Error('Solo se admiten JPG, PNG y WEBP.')
        const r = stripMetadata(new Uint8Array(await file.arrayBuffer()), d.format)
        const note = r.removed.length
          ? `Eliminado: ${r.removed.join(', ')}.${r.orientationKept ? ` ${ORIENTATION_NOTE}` : ''}`
          : 'No contenía metadatos que eliminar.'
        return {
          blob: new Blob([r.bytes as BlobPart], { type: d.mime }),
          name: outputName(file.name, '-sin-metadatos'),
          note,
        }
      }}
      optionsKey="fixed"
      runLabel="Eliminar metadatos"
      onRun={onRun}
      initialFiles={initialFiles}
      showSavings
      zipName="imagenes-sin-metadatos.zip"
      hint="Quita ubicación GPS, cámara, fechas, autor y comentarios sin recomprimir: la calidad no cambia."
      options={
        <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
          <li>
            <strong className="text-foreground font-medium">JPG:</strong> elimina EXIF (incluido
            GPS), XMP, IPTC y comentarios. Conserva el perfil de color.
          </li>
          <li>
            <strong className="text-foreground font-medium">PNG:</strong> elimina textos incrustados
            (autor, comentarios), EXIF y fecha.
          </li>
          <li>
            <strong className="text-foreground font-medium">WEBP:</strong> elimina EXIF y XMP.
          </li>
          <li>Los píxeles no se tocan: es una operación sin pérdida.</li>
        </ul>
      }
    />
  )
}
