import type { ToolMeta } from './types'

type ToolDefinition = Omit<ToolMeta, 'status' | 'local'> &
  Partial<Pick<ToolMeta, 'status' | 'local'>>

/** Valores por defecto honestos: toda herramienta nace PLANNED y con procesamiento local previsto. */
export function defineTools(defs: ToolDefinition[]): ToolMeta[] {
  return defs.map((d) => ({ status: 'PLANNED', local: true, ...d }))
}
