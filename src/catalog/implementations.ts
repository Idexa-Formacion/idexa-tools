import type { ToolLoader } from './types'

/**
 * Registro de implementaciones: id de herramienta → import dinámico de su módulo.
 * Cada herramienta vive en src/tools/<id>/ y se descarga solo al abrirla, de modo que
 * ninguna librería de procesamiento llega al dashboard.
 *
 * Regla: una herramienta solo puede tener estado IMPLEMENTED, TESTED o RELEASED si aparece
 * aquí (lo verifica src/catalog/registry.test.ts).
 */
export const toolImplementations: Readonly<Record<string, ToolLoader>> = {
  'file-type-detector': () => import('@/tools/file-type-detector/FileTypeDetector'),
}

export function getToolLoader(id: string): ToolLoader | undefined {
  return toolImplementations[id]
}
