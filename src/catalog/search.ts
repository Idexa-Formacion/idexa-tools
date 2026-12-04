import { normalize } from '@/lib/utils'
import { getCategory } from './categories'
import { isRunnable, tools as allTools } from './registry'
import type { ToolMeta } from './types'

interface IndexedTool {
  tool: ToolMeta
  name: string
  english: string
  slug: string
  category: string
  description: string
  tags: string[]
  formats: string[]
}

function buildIndex(list: readonly ToolMeta[]): IndexedTool[] {
  return list.map((tool) => ({
    tool,
    name: normalize(tool.name),
    english: normalize(tool.englishName),
    slug: tool.slug,
    category: normalize(
      [tool.category, ...(tool.alsoIn ?? [])].map((c) => `${getCategory(c).name} ${c}`).join(' '),
    ),
    description: normalize(tool.description),
    tags: tool.tags.map(normalize),
    formats: [...tool.inputs, ...tool.outputs].filter((f) => !['*', 'none', 'text'].includes(f)),
  }))
}

const defaultIndex = buildIndex(allTools)

function scoreTerm(entry: IndexedTool, term: string): number {
  const bare = term.startsWith('.') ? term.slice(1) : term
  let score = 0
  if (entry.name === term) score = Math.max(score, 100)
  if (entry.name.startsWith(term)) score = Math.max(score, 80)
  if (entry.name.split(/\s+/).some((w) => w.startsWith(term))) score = Math.max(score, 60)
  if (entry.english.split(/\s+/).some((w) => w.startsWith(term))) score = Math.max(score, 55)
  if (entry.formats.includes(bare)) score = Math.max(score, 50)
  if (entry.slug.includes(term)) score = Math.max(score, 45)
  if (entry.tags.some((t) => t.startsWith(term))) score = Math.max(score, 40)
  if (entry.name.includes(term) || entry.english.includes(term)) score = Math.max(score, 35)
  if (entry.category.split(/\s+/).some((w) => w.startsWith(term))) score = Math.max(score, 25)
  if (entry.tags.some((t) => t.includes(term))) score = Math.max(score, 20)
  if (entry.description.includes(term)) score = Math.max(score, 10)
  return score
}

/**
 * Búsqueda por nombre, nombre en inglés, categoría, descripción, etiquetas, extensión y formatos.
 * Todos los términos deben coincidir (AND). Sin acentos ni mayúsculas.
 */
export function searchTools(query: string, list?: readonly ToolMeta[]): ToolMeta[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return []
  const index = list ? buildIndex(list) : defaultIndex
  const results: { tool: ToolMeta; score: number }[] = []
  for (const entry of index) {
    let total = 0
    let matchedAll = true
    for (const term of terms) {
      const s = scoreTerm(entry, term)
      if (s === 0) {
        matchedAll = false
        break
      }
      total += s
    }
    if (matchedAll)
      results.push({
        tool: entry.tool,
        score: total + (isRunnable(entry.tool) ? 5 : 0) + (entry.tool.featured ? 3 : 0),
      })
  }
  return results
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name, 'es'))
    .map((r) => r.tool)
}
