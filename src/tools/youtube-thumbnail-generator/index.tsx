import type { ToolComponentProps } from '@/catalog/types'
import { CanvasComposer } from '../_shared/CanvasComposer'

export default function YoutubeThumbnailGenerator({ initialFiles, onRun }: ToolComponentProps) {
  return (
    <CanvasComposer
      presets={[{ id: 'hd', label: 'Miniatura de vídeo (16:9)', width: 1280, height: 720 }]}
      defaults={{
        title: '5 trucos de Excel que no conocías',
        subtitle: '',
        badge: 'Tutorial',
        c1: '#1d1a22',
        c2: '#9850a8',
        titleScale: 1.35,
      }}
      filePrefix="miniatura"
      initialFiles={initialFiles}
      onRun={onRun}
      tips="YouTube recomienda 1280×720 px y menos de 2 MB. Pocas palabras y grandes: la miniatura se ve muy pequeña en móviles."
    />
  )
}
