import { categories } from './categories'
import { businessTools } from './tools/business'
import { dataTools } from './tools/data'
import { designTools } from './tools/design'
import { developerTools } from './tools/developer'
import { fileTools } from './tools/files'
import { imageTools } from './tools/images'
import { mediaTools } from './tools/media'
import { pdfTools } from './tools/pdf'
import { securityTools } from './tools/security'
import { socialTools } from './tools/social'
import { textTools } from './tools/text'
import { utilityTools } from './tools/utilities'
import type { CategoryId, ToolMeta, ToolStatus } from './types'

/**
 * Catálogo completo. Para añadir herramientas basta con editar el archivo de su categoría
 * en ./tools; el núcleo no necesita cambios.
 */
export const tools: readonly ToolMeta[] = [
  ...imageTools,
  ...pdfTools,
  ...dataTools,
  ...developerTools,
  ...textTools,
  ...designTools,
  ...fileTools,
  ...utilityTools,
  ...businessTools,
  ...socialTools,
  ...securityTools,
  ...mediaTools,
]

const RUNNABLE: ReadonlySet<ToolStatus> = new Set(['IMPLEMENTED', 'TESTED', 'RELEASED'])

export function isRunnable(tool: Pick<ToolMeta, 'status'>): boolean {
  return RUNNABLE.has(tool.status)
}

const bySlug = new Map<string, ToolMeta>()
const byId = new Map<string, ToolMeta>()
const aliasToSlug = new Map<string, string>()

for (const tool of tools) {
  byId.set(tool.id, tool)
  bySlug.set(tool.slug, tool)
  for (const alias of tool.aliases ?? []) aliasToSlug.set(alias, tool.slug)
}

export function getToolBySlug(slug: string): ToolMeta | undefined {
  return bySlug.get(slug)
}

export function getToolById(id: string): ToolMeta | undefined {
  return byId.get(id)
}

/** Devuelve el slug canónico si `slug` es un alias (p. ej. text-diff → diff-checker). */
export function resolveAlias(slug: string): string | undefined {
  return aliasToSlug.get(slug)
}

/** Herramientas de una categoría, incluidas las enlazadas con `alsoIn`. Disponibles primero. */
export function getToolsByCategory(id: CategoryId): ToolMeta[] {
  return sortByAvailability(tools.filter((t) => t.category === id || t.alsoIn?.includes(id)))
}

export function countToolsByCategory(id: CategoryId): number {
  return getToolsByCategory(id).length
}

export function sortByAvailability(list: readonly ToolMeta[]): ToolMeta[] {
  return [...list].sort((a, b) => Number(isRunnable(b)) - Number(isRunnable(a)))
}

export function getFeaturedTools(): ToolMeta[] {
  return sortByAvailability(tools.filter((t) => t.featured))
}

export function getRunnableTools(): ToolMeta[] {
  return tools.filter(isRunnable)
}

export function getRelatedTools(tool: ToolMeta, limit = 4): ToolMeta[] {
  const sameCategory = getToolsByCategory(tool.category).filter((t) => t.id !== tool.id)
  return sortByAvailability(sameCategory).slice(0, limit)
}

export const catalogStats = {
  total: tools.length,
  runnable: tools.filter(isRunnable).length,
  categories: categories.length,
  /** Porcentaje de herramientas disponibles que procesan todo en el navegador. */
  localShare: Math.round(
    (tools.filter((t) => isRunnable(t) && t.local).length /
      Math.max(1, tools.filter(isRunnable).length)) *
      100,
  ),
}
