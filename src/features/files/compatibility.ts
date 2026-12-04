import { isRunnable, sortByAvailability, tools } from '@/catalog/registry'
import type { ToolMeta } from '@/catalog/types'
import type { DetectionResult } from './detect'

/** Herramientas del catálogo que aceptan el formato detectado (o cualquier archivo). */
export function getCompatibleTools(
  result: DetectionResult,
  list: readonly ToolMeta[] = tools,
): ToolMeta[] {
  const matching = list.filter((tool) => {
    if (result.format && tool.inputs.includes(result.format)) return true
    return tool.inputs.includes('*')
  })
  // Primero las específicas del formato, después las genéricas; dentro, disponibles primero.
  const specific = matching.filter((t) => result.format && t.inputs.includes(result.format))
  const generic = matching.filter((t) => !specific.includes(t))
  return [...sortByAvailability(specific), ...sortByAvailability(generic)]
}

export function countRunnable(list: readonly ToolMeta[]): number {
  return list.filter(isRunnable).length
}
