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
  // Fase 3
  'word-counter': () => import('@/tools/word-counter'),
  'character-counter': () => import('@/tools/character-counter'),
  'text-cleaner': () => import('@/tools/text-cleaner'),
  'markdown-editor': () => import('@/tools/markdown-editor'),
  'markdown-preview': () => import('@/tools/markdown-preview'),
  'remove-duplicate-lines': () => import('@/tools/remove-duplicate-lines'),
  'sort-lines': () => import('@/tools/sort-lines'),
  'reading-time-calculator': () => import('@/tools/reading-time-calculator'),
  'social-character-counter': () => import('@/tools/social-character-counter'),
  'regex-tester': () => import('@/tools/regex-tester'),
  'diff-checker': () => import('@/tools/diff-checker'),
  'jwt-decoder': () => import('@/tools/jwt-decoder'),
  'base64-tool': () => import('@/tools/base64-tool'),
  'url-encoder-decoder': () => import('@/tools/url-encoder-decoder'),
  'html-encoder-decoder': () => import('@/tools/html-encoder-decoder'),
  'hash-generator': () => import('@/tools/hash-generator'),
  'uuid-generator': () => import('@/tools/uuid-generator'),
  'timestamp-converter': () => import('@/tools/timestamp-converter'),
  'sql-formatter': () => import('@/tools/sql-formatter'),
  'yaml-formatter': () => import('@/tools/yaml-formatter'),
  'password-generator': () => import('@/tools/password-generator'),
  'passphrase-generator': () => import('@/tools/passphrase-generator'),
  'random-string-generator': () => import('@/tools/random-string-generator'),
  'secret-key-generator': () => import('@/tools/secret-key-generator'),
  'text-redactor': () => import('@/tools/text-redactor'),
  calculator: () => import('@/tools/calculator'),
  'unit-converter': () => import('@/tools/unit-converter'),
  'qr-code-generator': () => import('@/tools/qr-code-generator'),
  'aspect-ratio-calculator': () => import('@/tools/aspect-ratio-calculator'),
  'percentage-calculator': () => import('@/tools/percentage-calculator'),
  'color-picker': () => import('@/tools/color-picker'),
  'gradient-generator': () => import('@/tools/gradient-generator'),
  'palette-generator': () => import('@/tools/palette-generator'),
  'box-shadow-generator': () => import('@/tools/box-shadow-generator'),
  'border-radius-generator': () => import('@/tools/border-radius-generator'),
  'contrast-checker': () => import('@/tools/contrast-checker'),
  'typography-scale-generator': () => import('@/tools/typography-scale-generator'),
}

export function getToolLoader(id: string): ToolLoader | undefined {
  return toolImplementations[id]
}
