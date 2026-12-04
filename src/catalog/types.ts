import type { LucideIcon } from 'lucide-react'
import type { ComponentType } from 'react'

export const CATEGORY_IDS = [
  'images',
  'pdf',
  'data',
  'developer',
  'text',
  'design',
  'files',
  'utilities',
  'business',
  'social',
  'security',
  'media',
] as const

export type CategoryId = (typeof CATEGORY_IDS)[number]

export type CategoryTone = 'violet' | 'amber' | 'sky' | 'emerald' | 'rose' | 'slate'

export interface Category {
  id: CategoryId
  slug: string
  name: string
  description: string
  icon: LucideIcon
  tone: CategoryTone
}

/**
 * Estados de implementación (instruction.md §6).
 * Solo IMPLEMENTED, TESTED y RELEASED pueden ejecutarse.
 */
export const TOOL_STATUSES = [
  'PLANNED',
  'IN_PROGRESS',
  'IMPLEMENTED',
  'TESTED',
  'RELEASED',
] as const
export type ToolStatus = (typeof TOOL_STATUSES)[number]

/**
 * Formatos de entrada/salida. Los de archivo coinciden con los detectados por Universal Drop.
 * `text` = texto escrito o pegado; `*` = cualquier archivo; `none` = sin entrada (generadores).
 */
export const FILE_FORMATS = [
  'jpg',
  'png',
  'webp',
  'avif',
  'svg',
  'gif',
  'pdf',
  'csv',
  'json',
  'xml',
  'txt',
  'md',
  'yaml',
  'html',
  'sql',
  'zip',
  'mp3',
  'wav',
  'mp4',
  'mov',
  'webm',
  'ttf',
  'otf',
  'woff',
  'woff2',
] as const
export type FileFormat = (typeof FILE_FORMATS)[number]
export type Format = FileFormat | 'text' | '*' | 'none'

export interface ToolMeta {
  /** Identificador interno estable (no cambia aunque cambie el nombre visible). */
  id: string
  /** Slug de URL: /tools/:slug. */
  slug: string
  /** Nombre visible en español. */
  name: string
  /** Nombre original en inglés (se usa también como palabra clave de búsqueda). */
  englishName: string
  description: string
  category: CategoryId
  /** Otras categorías donde aparece la misma herramienta canónica (enlace cruzado). */
  alsoIn?: CategoryId[]
  /** Slugs antiguos o equivalentes que redirigen a esta herramienta. */
  aliases?: string[]
  tags: string[]
  status: ToolStatus
  inputs: Format[]
  outputs: Format[]
  /** true si todo el procesamiento ocurre en el navegador. */
  local: boolean
  /** Dependencias previstas o usadas (se cargan bajo demanda). */
  dependencies?: string[]
  /** Notas de compatibilidad de navegador. */
  browserSupport?: string
  icon: LucideIcon
  /** Selección editorial para el dashboard (no indica popularidad). */
  featured?: boolean
  /** Fase del roadmap en la que está prevista. */
  phase: number
}

export interface ToolComponentProps {
  tool: ToolMeta
  /** Archivos recibidos desde Universal Drop; la herramienta decide si los procesa. */
  initialFiles: File[]
  /** La herramienta debe llamarlo al ejecutar realmente su operación (alimenta el historial). */
  onRun: () => void
}

export type ToolModule = { default: ComponentType<ToolComponentProps> }
export type ToolLoader = () => Promise<ToolModule>
