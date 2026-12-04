import { describe, expect, it } from 'vitest'
import { categories, getCategoryBySlug } from './categories'
import { toolImplementations } from './implementations'
import { getToolBySlug, getToolsByCategory, isRunnable, resolveAlias, tools } from './registry'
import { CATEGORY_IDS, FILE_FORMATS, TOOL_STATUSES } from './types'

describe('catálogo', () => {
  it('tiene IDs y slugs únicos', () => {
    expect(new Set(tools.map((t) => t.id)).size).toBe(tools.length)
    expect(new Set(tools.map((t) => t.slug)).size).toBe(tools.length)
  })

  it('usa slugs aptos para URL', () => {
    for (const t of tools) expect(t.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('no permite alias que choquen con slugs existentes', () => {
    const slugs = new Set(tools.map((t) => t.slug))
    for (const t of tools) for (const a of t.aliases ?? []) expect(slugs.has(a)).toBe(false)
  })

  it('resuelve duplicidades semánticas con una herramienta canónica', () => {
    expect(resolveAlias('text-diff')).toBe('diff-checker')
    expect(resolveAlias('jwt-inspector')).toBe('jwt-decoder')
    expect(tools.filter((t) => t.slug === 'images-to-pdf')).toHaveLength(1)
    expect(getToolsByCategory('pdf').some((t) => t.id === 'images-to-pdf')).toBe(true)
    expect(getToolsByCategory('security').some((t) => t.id === 'jwt-decoder')).toBe(true)
  })

  it('usa categorías, estados y formatos válidos', () => {
    const formats = new Set<string>([...FILE_FORMATS, 'text', '*', 'none'])
    for (const t of tools) {
      expect(CATEGORY_IDS).toContain(t.category)
      expect(TOOL_STATUSES).toContain(t.status)
      for (const c of t.alsoIn ?? []) {
        expect(CATEGORY_IDS).toContain(c)
        expect(c).not.toBe(t.category)
      }
      for (const f of [...t.inputs, ...t.outputs]) expect(formats.has(f)).toBe(true)
      expect(t.name.length).toBeGreaterThan(2)
      expect(t.description.length).toBeGreaterThan(10)
    }
  })

  it('define las 12 categorías del producto y todas tienen herramientas', () => {
    expect(categories.map((c) => c.id)).toEqual([...CATEGORY_IDS])
    for (const c of categories) expect(getToolsByCategory(c.id).length).toBeGreaterThan(0)
    expect(getCategoryBySlug('imagenes')?.id).toBe('images')
    expect(getCategoryBySlug('images')?.id).toBe('images')
  })

  it('solo marca como ejecutable lo que tiene implementación registrada (y viceversa)', () => {
    for (const t of tools) {
      expect(isRunnable(t), `${t.id}: estado ${t.status}`).toBe(t.id in toolImplementations)
    }
    for (const id of Object.keys(toolImplementations))
      expect(tools.some((t) => t.id === id)).toBe(true)
  })

  it('encuentra herramientas por slug', () => {
    expect(getToolBySlug('file-type-detector')?.status).toBe('TESTED')
    expect(getToolBySlug('no-existe')).toBeUndefined()
  })

  it('lista primero las herramientas disponibles dentro de cada categoría', () => {
    for (const c of categories) {
      const flags = getToolsByCategory(c.id).map(isRunnable)
      const firstPlanned = flags.indexOf(false)
      if (firstPlanned >= 0) expect(flags.slice(firstPlanned)).not.toContain(true)
    }
  })
})
