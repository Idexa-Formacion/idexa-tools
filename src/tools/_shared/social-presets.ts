export interface SizePreset {
  id: string
  label: string
  width: number
  height: number
}

export const INSTAGRAM_PRESETS: SizePreset[] = [
  { id: 'square', label: 'Publicación cuadrada', width: 1080, height: 1080 },
  { id: 'portrait', label: 'Publicación vertical 4:5', width: 1080, height: 1350 },
  { id: 'landscape', label: 'Publicación horizontal 1,91:1', width: 1080, height: 566 },
  { id: 'story', label: 'Historia / Reel 9:16', width: 1080, height: 1920 },
  { id: 'profile', label: 'Foto de perfil', width: 320, height: 320 },
]

export const LINKEDIN_PRESETS: SizePreset[] = [
  { id: 'post', label: 'Publicación con imagen', width: 1200, height: 627 },
  { id: 'square', label: 'Publicación cuadrada', width: 1200, height: 1200 },
  { id: 'portrait', label: 'Publicación vertical', width: 1080, height: 1350 },
  { id: 'cover', label: 'Portada de perfil', width: 1584, height: 396 },
  { id: 'company', label: 'Portada de página de empresa', width: 1128, height: 191 },
  { id: 'profile', label: 'Foto de perfil / logotipo', width: 400, height: 400 },
]
