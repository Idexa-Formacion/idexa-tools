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
| TESTED | 1 — `file-type-detector` |
| IMPLEMENTED / IN_PROGRESS | 0 |
| PLANNED | 81 |
| **Total canónico** | **82** (85 propuestas − 3 duplicidades resueltas) |

### Duplicidades resueltas (herramienta canónica + enlace cruzado)

| Propuesta | Resolución |
|---|---|
| Images to PDF (Images y PDF) | Una herramienta `images-to-pdf` en Imágenes, visible también en PDF |
| JWT Decoder / JWT Inspector | `jwt-decoder` en Desarrollo, también en Seguridad; `/tools/jwt-inspector` redirige |
| Diff Checker / Text Diff | `diff-checker` en Desarrollo, también en Texto; `/tools/text-diff` redirige |

También con enlace cruzado: EXIF Remover (+ Seguridad), Hash Generator (+ Seguridad), JSON Formatter (+ Desarrollo).

### Herramientas verificadas

| Herramienta | Estado | Entrada → salida | Pruebas | Limitaciones | Verificado |
|---|---|---|---|---|---|
| Detector de tipo de archivo (`file-type-detector`) | TESTED | Cualquier archivo → informe JSON (copiar/descargar) | `src/features/files/detect.test.ts` (firmas de 17 formatos, texto, BOM, incoherencias, vacíos), `FileTypeDetector.test.tsx`, E2E `e2e/app.spec.ts` | Lee solo los primeros 4 KB; identifica contenedor ZIP pero no distingue DOCX/XLSX internamente; CSV sin extensión se detecta por heurística | 2026-12-04, v0.1.0 |

## Inventario completo

| Categoría | Herramienta | Nombre original | Slug | Fase | Estado |
|---|---|---|---|---|---|
| Imágenes | Compresor de imágenes | Image Compressor | `image-compressor` | 4 | PLANNED |
| Imágenes | Conversor de imágenes | Image Converter | `image-converter` | 4 | PLANNED |
| Imágenes | Redimensionar imágenes | Image Resizer | `image-resizer` | 4 | PLANNED |
| Imágenes | Recortar imágenes | Image Cropper | `image-cropper` | 4 | PLANNED |
| Imágenes | Rotar imágenes | Image Rotator | `image-rotator` | 4 | PLANNED |
| Imágenes | Optimizador de imágenes | Image Optimizer | `image-optimizer` | 4 | PLANNED |
| Imágenes | Visor de metadatos de imagen | Image Metadata Viewer | `image-metadata-viewer` | 4 | PLANNED |
| Imágenes (+ Seguridad) | Eliminar EXIF | EXIF Remover | `exif-remover` | 4 | PLANNED |
| Imágenes (+ PDF) | Imágenes a PDF | Images to PDF | `images-to-pdf` | 5 | PLANNED |
| PDF | Unir PDF | PDF Merger | `pdf-merger` | 5 | PLANNED |
| PDF | Dividir PDF | PDF Splitter | `pdf-splitter` | 5 | PLANNED |
| PDF | Comprimir PDF | PDF Compressor | `pdf-compressor` | 5 | PLANNED |
| PDF | Visor de PDF | PDF Viewer | `pdf-viewer` | 5 | PLANNED |
| PDF | Extraer páginas de PDF | PDF Page Extractor | `pdf-page-extractor` | 5 | PLANNED |
| PDF | Rotar páginas de PDF | PDF Page Rotator | `pdf-page-rotator` | 5 | PLANNED |
| PDF | Reordenar páginas de PDF | PDF Page Reorder | `pdf-page-reorder` | 5 | PLANNED |
| PDF | PDF a imágenes | PDF to Images | `pdf-to-images` | 5 | PLANNED |
| Datos | Visor de CSV | CSV Viewer | `csv-viewer` | 6 | PLANNED |
| Datos | Analizador de CSV | CSV Analyzer | `csv-analyzer` | 6 | PLANNED |
| Datos | Limpiador de CSV | CSV Cleaner | `csv-cleaner` | 6 | PLANNED |
| Datos | CSV a JSON | CSV to JSON | `csv-to-json` | 6 | PLANNED |
| Datos | JSON a CSV | JSON to CSV | `json-to-csv` | 6 | PLANNED |
| Datos (+ Desarrollo) | Formateador de JSON | JSON Formatter | `json-formatter` | 6 | PLANNED |
| Datos | Validador de JSON | JSON Validator | `json-validator` | 6 | PLANNED |
| Datos | Visor de JSON | JSON Viewer | `json-viewer` | 6 | PLANNED |
| Desarrollo | Probador de regex | Regex Tester | `regex-tester` | 3 | PLANNED |
| Desarrollo (+ Texto) | Comparador de textos | Diff Checker | `diff-checker` — alias: text-diff | 3 | PLANNED |
| Desarrollo (+ Seguridad) | Decodificador JWT | JWT Decoder | `jwt-decoder` — alias: jwt-inspector | 3 | PLANNED |
| Desarrollo | Base64 codificar / decodificar | Base64 Encoder / Decoder | `base64-tool` | 3 | PLANNED |
| Desarrollo | URL codificar / decodificar | URL Encoder / Decoder | `url-encoder-decoder` | 3 | PLANNED |
| Desarrollo | HTML codificar / decodificar | HTML Encoder / Decoder | `html-encoder-decoder` | 3 | PLANNED |
| Desarrollo (+ Seguridad) | Generador de hash | Hash Generator | `hash-generator` | 3 | PLANNED |
| Desarrollo | Generador de UUID | UUID Generator | `uuid-generator` | 3 | PLANNED |
| Desarrollo | Conversor de timestamp | Timestamp Converter | `timestamp-converter` | 3 | PLANNED |
| Desarrollo | Formateador de SQL | SQL Formatter | `sql-formatter` | 3 | PLANNED |
| Desarrollo | Formateador de YAML | YAML Formatter | `yaml-formatter` | 3 | PLANNED |
| Texto | Contador de palabras | Word Counter | `word-counter` | 3 | PLANNED |
| Texto | Contador de caracteres | Character Counter | `character-counter` | 3 | PLANNED |
| Texto | Limpiador de texto | Text Cleaner | `text-cleaner` | 3 | PLANNED |
| Texto | Editor Markdown | Markdown Editor | `markdown-editor` | 3 | PLANNED |
| Texto | Vista previa de Markdown | Markdown Preview | `markdown-preview` | 3 | PLANNED |
| Texto | Eliminar líneas duplicadas | Remove Duplicate Lines | `remove-duplicate-lines` | 3 | PLANNED |
| Texto | Ordenar líneas | Sort Lines | `sort-lines` | 3 | PLANNED |
| Texto | Tiempo de lectura | Reading Time Calculator | `reading-time-calculator` | 3 | PLANNED |
| Diseño | Selector de color | Color Picker | `color-picker` | 3 | PLANNED |
| Diseño | Generador de degradados | Gradient Generator | `gradient-generator` | 3 | PLANNED |
| Diseño | Generador de paletas | Palette Generator | `palette-generator` | 3 | PLANNED |
| Diseño | Generador de sombras CSS | CSS Box Shadow Generator | `box-shadow-generator` | 3 | PLANNED |
| Diseño | Generador de border-radius | Border Radius Generator | `border-radius-generator` | 3 | PLANNED |
| Diseño | Comprobador de contraste | Contrast Checker | `contrast-checker` | 3 | PLANNED |
| Diseño | Escala tipográfica | Typography Scale Generator | `typography-scale-generator` | 3 | PLANNED |
| Archivos | Crear ZIP | ZIP Creator | `zip-creator` | 4 | PLANNED |
| Archivos | Extraer ZIP | ZIP Extractor | `zip-extractor` | 4 | PLANNED |
| Archivos | Inspector de archivos | File Inspector | `file-inspector` | 4 | PLANNED |
| Archivos | Detector de tipo de archivo | File Type Detector | `file-type-detector` | 2 | TESTED |
| Archivos | Metadatos de archivo | File Metadata Viewer | `file-metadata-viewer` | 4 | PLANNED |
| Utilidades | Calculadora | Calculator | `calculator` | 3 | PLANNED |
| Utilidades | Conversor de unidades | Unit Converter | `unit-converter` | 3 | PLANNED |
| Utilidades | Generador de códigos QR | QR Code Generator | `qr-code-generator` | 3 | PLANNED |
| Utilidades | Calculadora de proporciones | Aspect Ratio Calculator | `aspect-ratio-calculator` | 3 | PLANNED |
| Utilidades | Calculadora de porcentajes | Percentage Calculator | `percentage-calculator` | 3 | PLANNED |
| Empresa | Generador de facturas | Invoice Generator | `invoice-generator` | 6 | PLANNED |
| Empresa | Generador de recibos | Receipt Generator | `receipt-generator` | 6 | PLANNED |
| Empresa | Informe de gastos | Expense Report Generator | `expense-report-generator` | 6 | PLANNED |
| Empresa | Calculadora de margen | Profit Margin Calculator | `profit-margin-calculator` | 6 | PLANNED |
| Empresa | Punto de equilibrio | Break-even Calculator | `break-even-calculator` | 6 | PLANNED |
| Redes sociales | Creador de imágenes sociales | Social Image Maker | `social-image-maker` | 4 | PLANNED |
| Redes sociales | Imágenes para Instagram | Instagram Image Resizer | `instagram-image-resizer` | 4 | PLANNED |
| Redes sociales | Imágenes para LinkedIn | LinkedIn Image Resizer | `linkedin-image-resizer` | 4 | PLANNED |
| Redes sociales | Miniaturas para YouTube | YouTube Thumbnail Generator | `youtube-thumbnail-generator` | 4 | PLANNED |
| Redes sociales | Contador para redes sociales | Social Character Counter | `social-character-counter` | 3 | PLANNED |
| Seguridad | Generador de contraseñas | Password Generator | `password-generator` | 3 | PLANNED |
| Seguridad | Generador de frases de paso | Passphrase Generator | `passphrase-generator` | 3 | PLANNED |
| Seguridad | Cadenas aleatorias | Random String Generator | `random-string-generator` | 3 | PLANNED |
| Seguridad | Generador de claves secretas | Secret Key Generator | `secret-key-generator` | 3 | PLANNED |
| Seguridad | Redactor de datos sensibles | Text Redactor | `text-redactor` | 3 | PLANNED |
| Multimedia | Inspector de audio | Audio Inspector | `audio-inspector` | 7 | PLANNED |
| Multimedia | Recortar audio | Audio Trimmer | `audio-trimmer` | 7 | PLANNED |
| Multimedia | Extraer fotogramas de vídeo | Video Frame Extractor | `video-frame-extractor` | 7 | PLANNED |
| Multimedia | Vídeo a GIF | Video to GIF | `video-to-gif` | 7 | PLANNED |
| Multimedia | Extraer fotogramas de GIF | GIF Frame Extractor | `gif-frame-extractor` | 7 | PLANNED |
| Multimedia | Metadatos de vídeo | Video Metadata Viewer | `video-metadata-viewer` | 7 | PLANNED |

## Reglas del catálogo

1. Los IDs y slugs son únicos y estables (verificado por test).
2. No duplicar implementaciones para herramientas equivalentes; usar `alsoIn` y `aliases`.
3. Documentar formatos admitidos, límites, compatibilidad y dependencias en los metadatos.
4. El estado debe reflejar la realidad y estar respaldado por pruebas.
5. Registrar fecha de última verificación y versión cuando una herramienta se publique.
