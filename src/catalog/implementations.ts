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
  'typography-scale-generator': () => import('@/tools/typography-scale-generator'), // Fase 4
  'image-compressor': () => import('@/tools/image-compressor'),
  'image-converter': () => import('@/tools/image-converter'),
  'image-resizer': () => import('@/tools/image-resizer'),
  'image-cropper': () => import('@/tools/image-cropper'),
  'image-rotator': () => import('@/tools/image-rotator'),
  'image-optimizer': () => import('@/tools/image-optimizer'),
  'image-metadata-viewer': () => import('@/tools/image-metadata-viewer'),
  'exif-remover': () => import('@/tools/exif-remover'),
  'zip-creator': () => import('@/tools/zip-creator'),
  'zip-extractor': () => import('@/tools/zip-extractor'),
  'file-inspector': () => import('@/tools/file-inspector'),
  'file-metadata-viewer': () => import('@/tools/file-metadata-viewer'),
  'social-image-maker': () => import('@/tools/social-image-maker'),
  'instagram-image-resizer': () => import('@/tools/instagram-image-resizer'),
  'linkedin-image-resizer': () => import('@/tools/linkedin-image-resizer'),
  'youtube-thumbnail-generator': () => import('@/tools/youtube-thumbnail-generator'), // Fase 5
  'pdf-merger': () => import('@/tools/pdf-merger'),
  'pdf-splitter': () => import('@/tools/pdf-splitter'),
  'pdf-compressor': () => import('@/tools/pdf-compressor'),
  'pdf-viewer': () => import('@/tools/pdf-viewer'),
  'pdf-page-extractor': () => import('@/tools/pdf-page-extractor'),
  'pdf-page-rotator': () => import('@/tools/pdf-page-rotator'),
  'pdf-page-reorder': () => import('@/tools/pdf-page-reorder'),
  'pdf-to-images': () => import('@/tools/pdf-to-images'),
  'images-to-pdf': () => import('@/tools/images-to-pdf'), // Fase 6
  'csv-viewer': () => import('@/tools/csv-viewer'),
  'csv-analyzer': () => import('@/tools/csv-analyzer'),
  'csv-cleaner': () => import('@/tools/csv-cleaner'),
  'csv-to-json': () => import('@/tools/csv-to-json'),
  'json-to-csv': () => import('@/tools/json-to-csv'),
  'json-formatter': () => import('@/tools/json-formatter'),
  'json-validator': () => import('@/tools/json-validator'),
  'json-viewer': () => import('@/tools/json-viewer'),
  'invoice-generator': () => import('@/tools/invoice-generator'),
  'receipt-generator': () => import('@/tools/receipt-generator'),
  'expense-report-generator': () => import('@/tools/expense-report-generator'),
  'profit-margin-calculator': () => import('@/tools/profit-margin-calculator'),
  'break-even-calculator': () => import('@/tools/break-even-calculator'), // Fase 7
  'audio-inspector': () => import('@/tools/audio-inspector'),
  'audio-trimmer': () => import('@/tools/audio-trimmer'),
  'video-frame-extractor': () => import('@/tools/video-frame-extractor'),
  'video-to-gif': () => import('@/tools/video-to-gif'),
  'gif-frame-extractor': () => import('@/tools/gif-frame-extractor'),
  'video-metadata-viewer': () => import('@/tools/video-metadata-viewer'),
}

export function getToolLoader(id: string): ToolLoader | undefined {
  return toolImplementations[id]
}
