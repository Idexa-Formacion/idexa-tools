# Arquitectura — Idexatools

> Estado: implementada para las Fases 1 a 7 (v0.2.0, 2026-12-04). 82 herramientas funcionales.

## Objetivo

Aplicación web estática (SPA) modular de herramientas online, con procesamiento local por defecto y una experiencia unificada para descubrir, ejecutar y reutilizar herramientas. Sin backend.

## Stack elegido y justificación

| Pieza | Elección | Motivo |
|---|---|---|
| UI | React 19 + TypeScript 6 (estricto, `noUncheckedIndexedAccess`) | Requisito del proyecto; ecosistema y tipado |
| Build | Vite 8 (Rolldown) | Arranque y build rápidos, code splitting por `import()` |
| Estilos | Tailwind CSS 4 (`@tailwindcss/vite`) con tokens en variables CSS | Sistema de diseño en un único archivo; tema claro/oscuro por clase |
| Componentes | Patrón shadcn/ui escrito a mano (`cva` + `tailwind-merge` + `clsx`) y primitivas Radix solo donde aportan accesibilidad (Dialog) | Control total del código, sin generar componentes que no se usan |
| Iconos | lucide-react | Consistencia; tree-shaking por icono |
| Routing | React Router 8 (data router, `createBrowserRouter`) | Rutas legibles, `errorElement`, `ScrollRestoration` |
| Estado | Zustand 5 + `persist` | Mínimo boilerplate; persistencia enchufable |
| Persistencia | IndexedDB vía `idb-keyval` (favoritos, historial); `localStorage` solo para ajustes | Lo pide la especificación; los ajustes son síncronos para aplicar el tema antes del primer pintado |
| Buscador | `cmdk` (paleta de comandos accesible) + motor de búsqueda propio | Navegación por teclado y ARIA combobox resueltos; puntuación adaptada al catálogo |
| Notificaciones | `sonner` | Accesible, ligera, con acciones «Deshacer» |
| Tests | Vitest + Testing Library + fake-indexeddb; Playwright + @axe-core/playwright | Unitarios, integración, E2E y accesibilidad automatizada |
| Calidad | ESLint 9 (typescript-eslint strict, react-hooks, jsx-a11y) + Prettier | ESLint 9 porque `eslint-plugin-jsx-a11y` aún no soporta ESLint 10 |

Descartado: fuentes web (pila tipográfica del sistema: cero peticiones y privacidad), Fuse.js (el motor propio basta), Comlink (los dos Workers usan `postMessage` directo) y **FFmpeg.wasm** (≈ 30 MB de núcleo WebAssembly y aislamiento cross-origin en su versión multihilo; las APIs nativas cubren las 6 herramientas multimedia).

### Librerías de procesamiento (solo dentro del chunk de la herramienta que las usa)

| Librería | Licencia | Uso |
|---|---|---|
| `pdf-lib` | MIT | Unir, dividir, extraer, rotar, reordenar, imágenes a PDF, facturas y recibos |
| `pdfjs-dist` 6 | Apache-2.0 | Visor, miniaturas, PDF a imágenes, compresión fuerte. Worker, cmaps, fuentes estándar y wasm se copian a `public/vendor/pdfjs` en el build (plugin `pdfjsAssets` en `vite.config.ts`) y se sirven desde el propio origen |
| `fflate` | MIT | ZIP, PNG8 (deflate) |
| `papaparse` | MIT | CSV |
| `exifr` | MIT | Lectura de metadatos de imagen |
| `gifenc` / `gifuct-js` | MIT | Codificación y decodificación de GIF; cuantización de paleta |
| `qrcode` | MIT | Códigos QR |
| `marked` + `dompurify` | MIT / MPL-2.0 o Apache-2.0 | Markdown a HTML saneado |
| `diff` | BSD-3-Clause | Comparador de textos |
| `sql-formatter`, `yaml` | MIT, ISC | Formateadores |
| `@scure/bip39` | MIT | Lista de palabras para frases de paso |

Dependencias de producción: licencias MIT, Apache-2.0, ISC, BSD-3-Clause y MPL-2.0/Apache-2.0 (DOMPurify, se elige Apache-2.0). Desarrollo: además MPL-2.0 (`@axe-core/playwright`, solo en pruebas, no se distribuye). `npm audit`: 0 vulnerabilidades (2026-12-04).

## Arquitectura lógica

```text
src/
├── app/router.tsx            Rutas → páginas lazy, errorElement
├── catalog/                  CATÁLOGO (metadatos, sin lógica de UI)
│   ├── types.ts              Contrato: ToolMeta, ToolStatus, Format, ToolComponentProps
│   ├── categories.ts         12 categorías (id estable + slug en español)
│   ├── tools/<categoría>.ts  Metadatos de cada herramienta
│   ├── registry.ts           Índices, consultas, estadísticas reales
│   ├── implementations.ts    id → () => import('@/tools/<id>/…')
│   └── search.ts             Búsqueda por nombre, nombre en inglés, categoría, etiquetas, formatos
├── features/                 LÓGICA Y ESTADO
│   ├── files/detect.ts       Detección por firma binaria + contenido + extensión
│   ├── files/compatibility.ts Formato detectado → herramientas compatibles
│   ├── drop/                 Universal Drop: hook, portapapeles, traspaso en memoria
│   ├── favorites/, history/, settings/, ui/   Stores Zustand
├── components/               PRESENTACIÓN
│   ├── layout/               AppLayout, Sidebar, MobileSidebar, Header, MobileNav, Footer, Logo
│   ├── search/               GlobalSearch, useSearchShortcut
│   ├── drop/UniversalDrop
│   ├── tools/                ToolCard, ToolGrid, ToolIcon, StatusBadge, FavoriteButton, CategoryCard, ToolRunner
│   ├── files/                FileUploader, ProcessingStatus, DownloadButton
│   ├── feedback/             ThemeProvider (+ Toaster), ErrorBoundary, RouteError
│   └── ui/                   Button, Badge, Kbd, Switch, EmptyState, Spinner, Section
├── pages/                    Dashboard, ToolsPage, CategoryPage, ToolPage, FavoritesPage, RecentPage, SettingsPage, PrivacyPage, NotFoundPage
├── components/tool-kit/      Piezas comunes de herramienta: Field/Select/Range/Checkbox/Segmented, CopyButton, Panel, StatGrid, OutputField, LoadTextButton
├── lib/                      download, random (criptográfico sin sesgo), encoding, textFile, filePicker, useObjectUrl, useRecordOnce
└── tools/
    ├── _shared/              Módulos compartidos entre herramientas (no se cargan en el dashboard)
    │   ├── image*.ts, image.worker.ts, ImageBatch, png8, metadata-strip, social-presets, CanvasComposer
    │   ├── pdf.ts (pdf-lib), pdfjs.ts (render cancelable), PdfPageGrid, PageTool, PdfDrop
    │   ├── csv.ts, json-check.ts, CsvInput, DataTable, money.ts, pdf-doc.ts
    │   └── audio.ts (WAV), mp4.ts, video.ts, gif.ts, Waveform
    ├── __tests__/            Tests por fase + smoke de montaje de todas las herramientas
    └── <id>/                 IMPLEMENTACIONES (un chunk por herramienta)
```

## Contrato de herramienta

**Metadatos** (`ToolMeta`, en `src/catalog/tools/<categoría>.ts`): `id` y `slug` estables, `name` (español), `englishName`, `description`, `category`, `alsoIn` (enlaces cruzados), `aliases` (slugs que redirigen), `tags`, `status`, `inputs`/`outputs` (`Format`), `local`, `dependencies`, `browserSupport`, `icon`, `featured` (selección editorial), `phase`.

**Implementación**: un módulo `src/tools/<id>/…tsx` con `export default` de un componente `ComponentType<ToolComponentProps>`:

```ts
interface ToolComponentProps {
  tool: ToolMeta
  initialFiles: File[]   // recibidos desde Universal Drop
  onRun: () => void      // llamar al ejecutar realmente la operación (alimenta el historial)
}
```

La lógica pura vive junto al componente (p. ej. `analyze.ts`) y se prueba por separado.

**Registro**: una línea en `src/catalog/implementations.ts`. Un test (`registry.test.ts`) garantiza que una herramienta es ejecutable (`IMPLEMENTED`/`TESTED`/`RELEASED`) **si y solo si** tiene implementación registrada. Así es imposible marcar como disponible algo que no existe, o publicar una implementación sin actualizar su estado.

`ToolRunner` crea los componentes `lazy()` una sola vez a nivel de módulo, los envuelve en `Suspense` y `ErrorBoundary` propios, entrega los archivos traspasados y conecta `onRun` con el historial. `ToolPage` decide entre `ToolRunner` y el aviso honesto de «todavía no disponible».

## Procesamiento local

- **Imágenes:** `processImage` envía el trabajo a un Web Worker (`image.worker.ts`) con `createImageBitmap` + `OffscreenCanvas`; si el navegador no los ofrece, el mismo pipeline (`image-pipeline.ts`) corre en el hilo principal. El soporte de codificación (WEBP, AVIF) se detecta en tiempo de ejecución (`useEncodeSupport`) y las opciones no soportadas se desactivan con aviso. PNG8 con paleta: cuantización `gifenc` + deflate `fflate`. La eliminación de metadatos JPEG/PNG/WEBP es **sin recodificar** (se eliminan segmentos/chunks) y conserva la orientación EXIF con un APP1 mínimo.
- **PDF:** edición con `pdf-lib` (carga validada: un PDF sin páginas o con catálogo ilegible se rechaza); render con pdf.js en su propio worker, con render cancelable sobre canvas fuera de pantalla para evitar carreras. Texto de documentos generados saneado a WinAnsi (`safeText`).
- **Regex:** ejecución en un Worker dedicado que se termina a los 1,5 s (protección frente a backtracking catastrófico).
- **Multimedia:** decodificación con Web Audio / elementos `<video>`; WAV codificado a mano; parser de cajas MP4 propio para metadatos; GIF compuesto con `gifenc`.
- **Salida:** todo se descarga como `Blob` con `URL.createObjectURL`, revocado tras usarse (`downloadBlob`, `useObjectUrl`).

## Flujo Universal Drop

1. Entrada: arrastrar/soltar, selector de archivos, Cmd/Ctrl+V (evento `paste`) o botón «Pegar imagen» (Async Clipboard API, solo si existe).
2. Validación: máx. 20 archivos y 200 MB por archivo (`DEFAULT_MAX_FILE_SIZE`).
3. Detección (`detectFile`): lee **solo los primeros 4 KB**. Orden: firma binaria → contenido textual (UTF-8 estricto, JSON, CSV, SVG, XML, HTML) → extensión (solo si el archivo está vacío). Señala incoherencias entre extensión y contenido.
4. Propuesta: herramientas compatibles con **todos** los archivos (específicas del formato primero, genéricas después; disponibles antes que planificadas). Las planificadas se listan como «en desarrollo».
5. Nada se procesa sin que el usuario elija una herramienta. Al elegir, los `File` se traspasan en memoria (`useFileHandoff`, nunca persistido) y la herramienta los recibe en `initialFiles`.

## Persistencia

| Dato | Dónde | Contenido |
|---|---|---|
| Ajustes | `localStorage` `idexatools:settings` | tema, historial activado |
| Favoritos | IndexedDB `idexatools/state` clave `favorites` | lista de ids |
| Historial | IndexedDB `idexatools/state` clave `history` | `{ toolId, usedAt, count }`, máx. 50 |
| Datos del emisor de facturas | `localStorage`, solo si el usuario marca «Recordar» | datos del emisor; se borran desmarcando la opción al generar |
| Archivos | memoria | nunca se persisten |

Si IndexedDB no está disponible, los datos viven en memoria durante la sesión.

## Rendimiento

- Code splitting por ruta (`React.lazy`) y por herramienta (`implementations.ts`).
- Vendors separados en chunks cacheables (`react`, `router`, `ui-vendor`). Carga inicial del dashboard ≈ 173 kB gzip de JS; no incluye ninguna librería de procesamiento (verificado en el build: pdf, csv, sql, yaml, etc. van en chunks separados).
- La detección de archivos lee como máximo 4 KB por archivo.

## Accesibilidad

Objetivo WCAG 2.2 AA. Enlace «Saltar al contenido», foco visible global, `aria-live` en estados de proceso, roles correctos (combobox, radiogroup, switch), `aria-pressed` en favoritos y filtros, `prefers-reduced-motion`. Auditoría axe automática en E2E (claro/oscuro, 3 tamaños): 0 violaciones.

## SEO

`useDocumentMeta` fija por página título, descripción, canonical bajo `https://tools.idexaformacion.com`, Open Graph y `robots`. Se marcan `noindex` las rutas personales (favoritos, recientes, ajustes), las herramientas no disponibles y los 404. `robots.txt` incluido con referencia al sitemap. `scripts/postbuild.mjs` genera `dist/sitemap.xml`, una página de entrada `.html` por ruta (título, descripción y canonical propios; permiten enlaces directos en hosting estático sin reescrituras) y `404.html`, desde el catálogo en cada `npm run build` (inicio, catálogo, privacidad, 12 categorías y 82 herramientas: 97 URL). Pendiente (Fase 8): datos estructurados y prerender si se necesita.

## Decisiones adoptadas (registro)

| # | Decisión | Motivo |
|---|---|---|
| D1 | Duplicidades semánticas resueltas con una herramienta canónica: `images-to-pdf` (Imágenes + PDF), `jwt-decoder` (alias `jwt-inspector`, también en Seguridad), `diff-checker` (alias `text-diff`, también en Texto) | instruction.md §6.1. Catálogo: 85 propuestas → 82 canónicas |
| D2 | Nombres visibles en español; `englishName` se conserva como palabra clave de búsqueda; `id` interno en inglés estable | instruction.md §5.3 |
| D3 | Slugs de categoría en español (`/category/imagenes`); también se acepta el id (`/category/images`) | SEO en español sin romper identificadores |
| D4 | `file-type-detector` implementada en Fase 2 | Es el mismo motor que Universal Drop; valida el contrato `ToolRunner` de extremo a extremo. No se ha adelantado ninguna otra herramienta |
| D5 | El historial solo se registra cuando una herramienta ejecuta su operación (`onRun`), no al visitar su página | instruction.md §10: «herramientas utilizadas» |
| D6 | «Tus más usadas» se calcula con el historial local; no hay métrica de popularidad global | No hay telemetría; no inventar datos |
| D7 | Identidad provisional con la paleta de la guía de navegación de IDEXA (morado #9850A8, lavanda #D0ACD6, amarillo #F4B030, pizarra #3F4E5B, rojo #E23350) e isotipo original | Pendiente de validación de marca |
| D8 | Sin selector de idioma visible | instruction.md §5.1: «cuando esté habilitado» (Fase 8) |
| D9 | Contacto corporativo: enlace a idexaformacion.com | No hay email de contacto confirmado; no se inventa |
| D10 | FFmpeg.wasm descartado; multimedia con APIs nativas + `gifenc`/`gifuct-js` | Coste de descarga y requisitos COOP/COEP desproporcionados para 6 herramientas |
| D11 | Recorte de audio exporta WAV | Codificar MP3/AAC requeriría códecs WASM pesados; WAV es universal y sin pérdida |
| D12 | «Comprimir PDF» ofrece modo sin pérdida y modo fuerte (rasterizado) claramente explicado | pdf-lib no recomprime imágenes internas; el usuario decide el compromiso |
| D13 | Kit de herramienta y módulos `_shared` comunes | Evitar componentes duplicados entre 82 herramientas |
| D14 | Sitemap adelantado de la Fase 8 | Coste mínimo y deriva directamente del catálogo |

## Investigación de referencia (Jellykit)

Fuente: página principal de https://jellykit.site/ consultada el 2026-12-04 mediante extracción de contenido. No se han inspeccionado páginas internas (categoría, herramienta) ni el comportamiento interactivo del buscador.

| Elemento | Evidencia | Comportamiento | Decisión Idexatools | Estado |
|---|---|---|---|---|
| Cabecera | jellykit.site | Logo, campo «Search everything» con ⌘K, enlaces Home/Recent/Favorites, indicador «Local», idioma, ajustes | Header con buscador ⌘K/Ctrl+K, indicador «Local» enlazado a Privacidad, tema | Observado |
| Sidebar | jellykit.site | Lista de categorías con contador; enlaces de contacto, privacidad y ajustes | Sidebar con navegación, categorías con contador real, Ajustes y Privacidad | Observado (posición inferida) |
| Barra inferior móvil | jellykit.site | Home, Browse, Search, Recent, Settings | Barra inferior: Inicio, Explorar, Buscar, Favoritos, Recientes | Inferido |
| Hero | jellykit.site | Titular, tipos de archivo, afirmación de privacidad, cifras | Titular propio, cifras calculadas del catálogo (no infladas) | Observado |
| Drop zone universal | jellykit.site | «Drop anything», tipos aceptados, elegir archivo, pegar ⌘V, nota de privacidad | Universal Drop con detección por firma, elegir, pegar y herramientas compatibles | Observado; flujo posterior inferido |
| Tarjetas | jellykit.site | Etiqueta de categoría/formato, nombre, descripción; destacadas con badge | Tarjeta con icono, nombre, descripción, categoría, estado honesto y estrella | Observado |
| Favoritos | jellykit.site | Estrella para fijar, guardado en navegador | Igual, en IndexedDB | Observado |
| Recientes | jellykit.site | «Recent files» con nombres y miniaturas | **Distinto a propósito**: solo herramienta y fecha, sin nombres de archivo | Observado |
| Más usadas | jellykit.site | Lista curada a mano | Destacadas editoriales + «Tus más usadas» desde historial local | Observado |
| Buscador | jellykit.site | Solo el campo; resultados no observados | Paleta de comandos con resultados instantáneos, grupos y estado vacío | Pendiente de observar |
| Página de categoría | jellykit.site | Cabecera, descripción, fila destacada, lista | Cabecera, descripción, contadores, rejilla, otras categorías | Inferido |
| Página de herramienta | — | No inspeccionada | Diseño propio: ruta de navegación, ficha técnica, relacionadas | Pendiente |

No se ha copiado código, textos, marca ni recursos gráficos.

## Decisiones pendientes

- Hosting: GitHub Pages desplegado con GitHub Actions (`.github/workflows/deploy.yml`); alternativa Apache por FTP (`public/.htaccess`). Ruta base configurable con `BASE_PATH` (Pages sin dominio propio: `/idexa-tools/`).
- Validación de identidad visual y logotipo por IDEXA.
- Política de soporte de navegadores (propuesta: últimas 2 versiones de Chrome, Edge, Firefox, Safari).
- Límites por herramienta (por defecto 200 MB).
- Analítica respetuosa con la privacidad (actualmente ninguna).
- Email/canal de contacto corporativo.
