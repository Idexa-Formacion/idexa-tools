import type { ToolComponentProps } from '@/catalog/types'
import { CanvasComposer } from '../_shared/CanvasComposer'
import type { SizePreset } from '../_shared/social-presets'

const PRESETS: SizePreset[] = [
  { id: 'square', label: 'Cuadrado (Instagram, LinkedIn)', width: 1080, height: 1080 },
  { id: 'portrait', label: 'Vertical 4:5', width: 1080, height: 1350 },
  { id: 'story', label: 'Historia 9:16', width: 1080, height: 1920 },
  { id: 'linkedin', label: 'LinkedIn horizontal', width: 1200, height: 627 },
  { id: 'og', label: 'Enlace compartido (Open Graph)', width: 1200, height: 630 },
  { id: 'x', label: 'X (Twitter) horizontal', width: 1600, height: 900 },
]

export default function SocialImageMaker({ initialFiles, onRun }: ToolComponentProps) {
  return (
    <CanvasComposer
      presets={PRESETS}
      defaults={{
        title: 'Nuevo curso de Excel con IA',
        subtitle: 'Inscripciones abiertas · Plazas limitadas',
        badge: 'Novedad',
        c1: '#9850a8',
        c2: '#3f4e5b',
        titleScale: 1,
      }}
      filePrefix="publicacion"
      initialFiles={initialFiles}
      onRun={onRun}
      tips="Usa poco texto y buen contraste: muchas personas verán la imagen en el móvil."
    />
  )
}
