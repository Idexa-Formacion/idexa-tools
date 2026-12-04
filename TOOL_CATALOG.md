# Catálogo de herramientas — Idexatools

## Convenciones

Fuente de verdad: los metadatos en `src/catalog/tools/*.ts`. Esta tabla se genera con `npm run catalog:table`; actualízala al cambiar el catálogo.

Estados:
- `PLANNED`: planificada.
- `IN_PROGRESS`: en desarrollo.
- `IMPLEMENTED`: implementación terminada, aún sin validar completamente.
- `TESTED`: pruebas funcionales de entrada/salida superadas.
- `RELEASED`: publicada y verificada en producción.

En la interfaz, `PLANNED` se muestra como «Próximamente», `IN_PROGRESS` como «En desarrollo» e `IMPLEMENTED`/`TESTED`/`RELEASED` como «Disponible». Un test impide que una herramienta figure como ejecutable sin implementación registrada.

## Resumen (2026-12-04)

| Estado | Herramientas |
|---|---|
| RELEASED | 0 (no hay despliegue) |
| TESTED | 82 |
| IMPLEMENTED / IN_PROGRESS | 0 |
| PLANNED | 0 |
| **Total canónico** | **82** (85 propuestas − 3 duplicidades resueltas) |

### Duplicidades resueltas (herramienta canónica + enlace cruzado)

| Propuesta | Resolución |
|---|---|
| Images to PDF (Images y PDF) | Una herramienta `images-to-pdf` en Imágenes, visible también en PDF |
| JWT Decoder / JWT Inspector | `jwt-decoder` en Desarrollo, también en Seguridad; `/tools/jwt-inspector` redirige |
| Diff Checker / Text Diff | `diff-checker` en Desarrollo, también en Texto; `/tools/text-diff` redirige |

También con enlace cruzado: EXIF Remover (+ Seguridad), Hash Generator (+ Seguridad), JSON Formatter (+ Desarrollo).

### Herramientas verificadas

Las 82 herramientas están en `TESTED` (v0.2.0, 2026-12-04). Pruebas por bloque:

| Bloque | Herramientas | Pruebas unitarias / integración | E2E | Limitaciones conocidas |
|---|---|---|---|---|
| Fase 2 | `file-type-detector` | `src/features/files/detect.test.ts`, `FileTypeDetector.test.tsx` | `e2e/app.spec.ts` | Lee 4 KB; no distingue DOCX/XLSX dentro del ZIP |
| Fase 3 | Texto, Desarrollo, Seguridad, Utilidades, Diseño, contador social (37) | `src/tools/__tests__/{text,developer,security,utilities,design}.test.ts`, `interaction.test.tsx` | `e2e/tools-phase3.spec.ts` | Regex con límite de 1,5 s; SQL/YAML según las librerías `sql-formatter`/`yaml` |
| Fase 4 | Imágenes, Archivos, imágenes sociales (16) | `src/tools/__tests__/files-images.test.ts` | `e2e/tools-phase4.spec.ts` | AVIF/WEBP según soporte de codificación del navegador; 80 MB y 100 Mpx por imagen; ZIP hasta 1 GB descomprimido |
| Fase 5 | PDF + imágenes a PDF (9) | `src/tools/__tests__/pdf.test.ts` | `e2e/tools-phase5.spec.ts` | No se abren PDF con contraseña; 200 MB; el modo fuerte de compresión rasteriza las páginas |
| Fase 6 | Datos y Empresa (13) | `src/tools/__tests__/data-business.test.ts` | `e2e/tools-phase6.spec.ts` | CSV hasta 100 MB; los documentos generados no sustituyen asesoramiento fiscal |
| Fase 7 | Multimedia (6) | `src/tools/__tests__/media.test.ts` | `e2e/tools-phase7.spec.ts` | Solo formatos que decodifica el navegador; audio 200 MB, vídeo 1 GB; recorte exporta WAV |
| Todas | Montaje sin errores de cada herramienta | `src/tools/__tests__/smoke.test.tsx` | Auditorías axe WCAG 2.2 AA en cada spec E2E de fase | — |

## Inventario completo

| Categoría | Herramienta | Nombre original | Slug | Fase | Estado |
|---|---|---|---|---|---|
| Imágenes | Compresor de imágenes | Image Compressor | `image-compressor` | 4 | TESTED |
| Imágenes | Conversor de imágenes | Image Converter | `image-converter` | 4 | TESTED |
| Imágenes | Redimensionar imágenes | Image Resizer | `image-resizer` | 4 | TESTED |
| Imágenes | Recortar imágenes | Image Cropper | `image-cropper` | 4 | TESTED |
| Imágenes | Rotar imágenes | Image Rotator | `image-rotator` | 4 | TESTED |
| Imágenes | Optimizador de imágenes | Image Optimizer | `image-optimizer` | 4 | TESTED |
| Imágenes | Visor de metadatos de imagen | Image Metadata Viewer | `image-metadata-viewer` | 4 | TESTED |
| Imágenes (+ Seguridad) | Eliminar EXIF | EXIF Remover | `exif-remover` | 4 | TESTED |
| Imágenes (+ PDF) | Imágenes a PDF | Images to PDF | `images-to-pdf` | 5 | TESTED |
| PDF | Unir PDF | PDF Merger | `pdf-merger` | 5 | TESTED |
| PDF | Dividir PDF | PDF Splitter | `pdf-splitter` | 5 | TESTED |
| PDF | Comprimir PDF | PDF Compressor | `pdf-compressor` | 5 | TESTED |
| PDF | Visor de PDF | PDF Viewer | `pdf-viewer` | 5 | TESTED |
| PDF | Extraer páginas de PDF | PDF Page Extractor | `pdf-page-extractor` | 5 | TESTED |
| PDF | Rotar páginas de PDF | PDF Page Rotator | `pdf-page-rotator` | 5 | TESTED |
| PDF | Reordenar páginas de PDF | PDF Page Reorder | `pdf-page-reorder` | 5 | TESTED |
| PDF | PDF a imágenes | PDF to Images | `pdf-to-images` | 5 | TESTED |
| Datos | Visor de CSV | CSV Viewer | `csv-viewer` | 6 | TESTED |
| Datos | Analizador de CSV | CSV Analyzer | `csv-analyzer` | 6 | TESTED |
| Datos | Limpiador de CSV | CSV Cleaner | `csv-cleaner` | 6 | TESTED |
| Datos | CSV a JSON | CSV to JSON | `csv-to-json` | 6 | TESTED |
| Datos | JSON a CSV | JSON to CSV | `json-to-csv` | 6 | TESTED |
| Datos (+ Desarrollo) | Formateador de JSON | JSON Formatter | `json-formatter` | 6 | TESTED |
| Datos | Validador de JSON | JSON Validator | `json-validator` | 6 | TESTED |
| Datos | Visor de JSON | JSON Viewer | `json-viewer` | 6 | TESTED |
| Desarrollo | Probador de regex | Regex Tester | `regex-tester` | 3 | TESTED |
| Desarrollo (+ Texto) | Comparador de textos | Diff Checker | `diff-checker` — alias: text-diff | 3 | TESTED |
| Desarrollo (+ Seguridad) | Decodificador JWT | JWT Decoder | `jwt-decoder` — alias: jwt-inspector | 3 | TESTED |
| Desarrollo | Base64 codificar / decodificar | Base64 Encoder / Decoder | `base64-tool` | 3 | TESTED |
| Desarrollo | URL codificar / decodificar | URL Encoder / Decoder | `url-encoder-decoder` | 3 | TESTED |
| Desarrollo | HTML codificar / decodificar | HTML Encoder / Decoder | `html-encoder-decoder` | 3 | TESTED |
| Desarrollo (+ Seguridad) | Generador de hash | Hash Generator | `hash-generator` | 3 | TESTED |
| Desarrollo | Generador de UUID | UUID Generator | `uuid-generator` | 3 | TESTED |
| Desarrollo | Conversor de timestamp | Timestamp Converter | `timestamp-converter` | 3 | TESTED |
| Desarrollo | Formateador de SQL | SQL Formatter | `sql-formatter` | 3 | TESTED |
| Desarrollo | Formateador de YAML | YAML Formatter | `yaml-formatter` | 3 | TESTED |
| Texto | Contador de palabras | Word Counter | `word-counter` | 3 | TESTED |
| Texto | Contador de caracteres | Character Counter | `character-counter` | 3 | TESTED |
| Texto | Limpiador de texto | Text Cleaner | `text-cleaner` | 3 | TESTED |
| Texto | Editor Markdown | Markdown Editor | `markdown-editor` | 3 | TESTED |
| Texto | Vista previa de Markdown | Markdown Preview | `markdown-preview` | 3 | TESTED |
| Texto | Eliminar líneas duplicadas | Remove Duplicate Lines | `remove-duplicate-lines` | 3 | TESTED |
| Texto | Ordenar líneas | Sort Lines | `sort-lines` | 3 | TESTED |
| Texto | Tiempo de lectura | Reading Time Calculator | `reading-time-calculator` | 3 | TESTED |
| Diseño | Selector de color | Color Picker | `color-picker` | 3 | TESTED |
| Diseño | Generador de degradados | Gradient Generator | `gradient-generator` | 3 | TESTED |
| Diseño | Generador de paletas | Palette Generator | `palette-generator` | 3 | TESTED |
| Diseño | Generador de sombras CSS | CSS Box Shadow Generator | `box-shadow-generator` | 3 | TESTED |
| Diseño | Generador de border-radius | Border Radius Generator | `border-radius-generator` | 3 | TESTED |
| Diseño | Comprobador de contraste | Contrast Checker | `contrast-checker` | 3 | TESTED |
| Diseño | Escala tipográfica | Typography Scale Generator | `typography-scale-generator` | 3 | TESTED |
| Archivos | Crear ZIP | ZIP Creator | `zip-creator` | 4 | TESTED |
| Archivos | Extraer ZIP | ZIP Extractor | `zip-extractor` | 4 | TESTED |
| Archivos | Inspector de archivos | File Inspector | `file-inspector` | 4 | TESTED |
| Archivos | Detector de tipo de archivo | File Type Detector | `file-type-detector` | 2 | TESTED |
| Archivos | Metadatos de archivo | File Metadata Viewer | `file-metadata-viewer` | 4 | TESTED |
| Utilidades | Calculadora | Calculator | `calculator` | 3 | TESTED |
| Utilidades | Conversor de unidades | Unit Converter | `unit-converter` | 3 | TESTED |
| Utilidades | Generador de códigos QR | QR Code Generator | `qr-code-generator` | 3 | TESTED |
| Utilidades | Calculadora de proporciones | Aspect Ratio Calculator | `aspect-ratio-calculator` | 3 | TESTED |
| Utilidades | Calculadora de porcentajes | Percentage Calculator | `percentage-calculator` | 3 | TESTED |
| Empresa | Generador de facturas | Invoice Generator | `invoice-generator` | 6 | TESTED |
| Empresa | Generador de recibos | Receipt Generator | `receipt-generator` | 6 | TESTED |
| Empresa | Informe de gastos | Expense Report Generator | `expense-report-generator` | 6 | TESTED |
| Empresa | Calculadora de margen | Profit Margin Calculator | `profit-margin-calculator` | 6 | TESTED |
| Empresa | Punto de equilibrio | Break-even Calculator | `break-even-calculator` | 6 | TESTED |
| Redes sociales | Creador de imágenes sociales | Social Image Maker | `social-image-maker` | 4 | TESTED |
| Redes sociales | Imágenes para Instagram | Instagram Image Resizer | `instagram-image-resizer` | 4 | TESTED |
| Redes sociales | Imágenes para LinkedIn | LinkedIn Image Resizer | `linkedin-image-resizer` | 4 | TESTED |
| Redes sociales | Miniaturas para YouTube | YouTube Thumbnail Generator | `youtube-thumbnail-generator` | 4 | TESTED |
| Redes sociales | Contador para redes sociales | Social Character Counter | `social-character-counter` | 3 | TESTED |
| Seguridad | Generador de contraseñas | Password Generator | `password-generator` | 3 | TESTED |
| Seguridad | Generador de frases de paso | Passphrase Generator | `passphrase-generator` | 3 | TESTED |
| Seguridad | Cadenas aleatorias | Random String Generator | `random-string-generator` | 3 | TESTED |
| Seguridad | Generador de claves secretas | Secret Key Generator | `secret-key-generator` | 3 | TESTED |
| Seguridad | Redactor de datos sensibles | Text Redactor | `text-redactor` | 3 | TESTED |
| Multimedia | Inspector de audio | Audio Inspector | `audio-inspector` | 7 | TESTED |
| Multimedia | Recortar audio | Audio Trimmer | `audio-trimmer` | 7 | TESTED |
| Multimedia | Extraer fotogramas de vídeo | Video Frame Extractor | `video-frame-extractor` | 7 | TESTED |
| Multimedia | Vídeo a GIF | Video to GIF | `video-to-gif` | 7 | TESTED |
| Multimedia | Extraer fotogramas de GIF | GIF Frame Extractor | `gif-frame-extractor` | 7 | TESTED |
| Multimedia | Metadatos de vídeo | Video Metadata Viewer | `video-metadata-viewer` | 7 | TESTED |

## Reglas del catálogo

1. Los IDs y slugs son únicos y estables (verificado por test).
2. No duplicar implementaciones para herramientas equivalentes; usar `alsoIn` y `aliases`.
3. Documentar formatos admitidos, límites, compatibilidad y dependencias en los metadatos.
4. El estado debe reflejar la realidad y estar respaldado por pruebas.
5. Registrar fecha de última verificación y versión cuando una herramienta se publique.
