# Roadmap — Idexatools

## Estado general

**Fase actual:** Fases 0 a 7 completadas (v0.2.0, 2026-12-04): las 82 herramientas del catálogo son funcionales y están probadas. Siguiente: **Fase 8 — Optimización** (no iniciada).
**Dominio objetivo:** `https://tools.idexaformacion.com` (no desplegado).

Los estados se actualizan con evidencia de implementación y pruebas. No se marcan tareas como completadas por haber generado únicamente interfaces visuales.

## Fase 0 — Descubrimiento ✅

- [x] Inspeccionar la referencia Jellykit (página principal). → `ARCHITECTURE.md` § Investigación de referencia
- [x] Documentar patrones observados e inferidos por separado. → matriz con estado observado / inferido / pendiente
- [x] Revisar activos de marca de IDEXA. → No hay activos en el repositorio; paleta de la guía de navegación de IDEXA aplicada como **provisional** (D7)
- [x] Confirmar requisitos y alcance del MVP. → Fases 1-2 según encargo del 2026-12-04
- [x] Elegir stack y documentar decisiones. → `ARCHITECTURE.md` § Stack
- [x] Identificar riesgos y dependencias. → § Riesgos (abajo)

## Fase 1 — Fundamentos ✅

- [x] Inicializar proyecto (Vite 8 + React 19 + TypeScript 6, git).
- [x] Configurar TypeScript estricto (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`).
- [x] Configurar lint y formato (ESLint 9 + typescript-eslint strict + react-hooks + jsx-a11y; Prettier).
- [x] Configurar routing (8 rutas de la especificación + 404, páginas lazy, `errorElement`).
- [x] Definir tokens y sistema visual (variables CSS, tema claro/oscuro/sistema sin parpadeo).
- [x] Crear layout y componentes compartidos (AppLayout, Sidebar, Header, MobileNav, Footer, Button, Badge, EmptyState…).
- [x] Sistema de notificaciones (sonner) y gestión de errores (ErrorBoundary por página y por herramienta, RouteError).
- [x] Estructura modular de herramientas (contrato `ToolMeta` + `ToolComponentProps`, registro de implementaciones, `ToolRunner`).
- [x] Configurar pruebas automatizadas (Vitest + Testing Library; Playwright + axe).

**Aceptación:** aplicación base ejecutable, rutas principales y pruebas iniciales pasando. **Cumplido.**

## Fase 2 — Experiencia principal ✅

- [x] Dashboard (hero con cifras reales, Universal Drop, favoritos, recientes, más usadas, disponibles, destacadas, categorías, privacidad).
- [x] Sidebar y categorías (12 páginas de categoría con contadores reales y enlaces cruzados).
- [x] Catálogo `/tools` con filtros por texto, categoría y disponibilidad, persistidos en la URL.
- [x] Buscador global con Cmd+K / Ctrl+K (no interfiere al escribir en campos), navegación por teclado y estado sin resultados.
- [x] Favoritos (IndexedDB, vista propia, deshacer).
- [x] Historial (IndexedDB, solo herramienta/fecha/usos, desactivable y borrable).
- [x] Universal Drop (arrastrar, elegir, pegar; detección por firma; herramientas compatibles; traspaso a la herramienta elegida).
- [x] Página individual de herramienta (ejecutable o aviso honesto, ficha técnica, relacionadas, alias → canónica).
- [x] Responsive (escritorio ≥1024 sidebar fija; tablet panel lateral; móvil panel + barra inferior) y accesibilidad inicial.

**Aceptación:** navegación completa y persistencia local verificadas. **Cumplido.**

### Evidencia de validación (2026-12-04)

| Comprobación | Resultado |
|---|---|
| `npm run build` | ✅ sin errores ni avisos |
| `npm run lint` | ✅ 0 errores, 0 avisos |
| `npm run test` | ✅ 84/84 (detección, catálogo, búsqueda, stores, herramienta, rutas, Universal Drop, buscador, atajo) |
| `npm run test:e2e` | ✅ 71 superadas, 1 omitida por diseño (teclado físico en móvil) — escritorio 1440, tablet 820, móvil Pixel 7 |
| Rutas | ✅ carga directa y recarga de las 9 rutas, 404, sin scroll horizontal ni errores de consola |
| Teclado | ✅ enlace de salto, foco visible, Ctrl/Cmd+K, flechas/Enter/Esc en el buscador |
| Accesibilidad (axe WCAG 2.2 A/AA) | ✅ 0 violaciones en 7 pantallas × 3 tamaños, claro y oscuro |
| Estados | ✅ carga (Suspense), vacío (favoritos, recientes, filtros, buscador), error (ErrorBoundary, RouteError, archivos rechazados) |

### Problemas encontrados y resueltos

- Contraste insuficiente del badge «Disponible» (3,9:1) → color de éxito oscurecido (≥ 4,5:1).
- Isotipo invisible en móvil por ID de degradado SVG duplicado con la copia oculta del sidebar → ID único por instancia.
- Nombres accesibles que no coincidían con el texto visible (logo y buscador, WCAG 2.5.3) → corregido.
- Chunk inicial de 529 kB → vendors separados en chunks cacheables.
- ESLint 10 incompatible con `eslint-plugin-jsx-a11y` → ESLint 9.

## Fase 3 — Primer grupo funcional ✅ (37 herramientas)

- [x] Texto (8): contador de palabras, contador de caracteres, limpiador, editor Markdown, vista previa de Markdown, eliminar líneas duplicadas, ordenar líneas, tiempo de lectura.
- [x] Desarrollo (11): regex (Worker con timeout de 1,5 s), comparador de textos, JWT, Base64, URL, HTML entities, hash (Web Crypto), UUID, timestamp, SQL, YAML.
- [x] Seguridad (5): contraseñas, frases de paso (lista BIP39), cadenas aleatorias, claves secretas (aleatoriedad criptográfica sin sesgo) y redactor de datos sensibles.
- [x] Utilidades (5): calculadora, unidades, QR, proporciones, porcentajes.
- [x] Diseño (7): color, degradados, paletas, sombras, border-radius, contraste WCAG, escala tipográfica. Más el contador para redes sociales.

**Evidencia:** `src/tools/__tests__/{text,developer,security,utilities,design}.test.ts`, `e2e/tools-phase3.spec.ts`.

## Fase 4 — Archivos e imágenes ✅ (16 herramientas)

- [x] Imágenes (8): compresor, conversor (JPG/PNG/WEBP/AVIF según soporte del navegador), redimensionar, recortar, rotar, optimizador, visor de metadatos, eliminar EXIF (sin recodificar JPEG/PNG/WEBP y conservando la orientación).
- [x] Archivos (4): crear ZIP, extraer ZIP (protección frente a zip bombs: 1 GB descomprimido), inspector y metadatos de archivo.
- [x] Redes sociales (4): creador de imágenes sociales, Instagram, LinkedIn, miniaturas de YouTube.
- [x] Pipeline en Web Worker con OffscreenCanvas y alternativa en hilo principal; límites de 80 MB por imagen y 100 Mpx.

**Evidencia:** `src/tools/__tests__/files-images.test.ts`, `e2e/tools-phase4.spec.ts` (archivos válidos, corruptos, formatos no soportados, lotes).

## Fase 5 — PDF ✅ (9 herramientas)

- [x] Visor (pdf.js: zoom, ajustar a ancho, navegación por teclado).
- [x] Unir, dividir (rangos y grupos), extraer, rotar y reordenar páginas.
- [x] PDF a imágenes e imágenes a PDF.
- [x] Comprimir PDF con dos modos: **sin pérdida** (reescritura con object streams, sin metadatos) y **fuerte** (cada página a JPG con calidad ajustable; avisa de que el texto deja de ser seleccionable). Si el resultado no es menor, no descarga nada y lo dice.
- [x] PDF protegidos (mensaje claro), dañados o truncados (rechazados) y límite de 200 MB.

**Evidencia:** `src/tools/__tests__/pdf.test.ts`, `e2e/tools-phase5.spec.ts` con fixtures cifrado y dañado. Limitación: no se descifran PDF protegidos; el modo sin pérdida no recomprime imágenes internas.

## Fase 6 — Data y Business ✅ (13 herramientas)

- [x] Datos (8): visor, analizador y limpiador de CSV (UTF-8 con alternativa Windows-1252), CSV→JSON, JSON→CSV, formateador, validador (línea y columna del error) y visor en árbol de JSON.
- [x] Empresa (5): facturas (IVA/IRPF, importe en letras, PDF), recibos, informe de gastos, margen y punto de equilibrio.

**Evidencia:** `src/tools/__tests__/data-business.test.ts`, `e2e/tools-phase6.spec.ts` (totales verificados dentro del PDF generado).

## Fase 7 — Multimedia ✅ (6 herramientas)

- [x] Inspector de audio y metadatos de vídeo (parser MP4 propio + APIs nativas).
- [x] Recortar audio (exporta WAV, con forma de onda).
- [x] Extraer fotogramas de vídeo, vídeo a GIF y extraer fotogramas de GIF.
- [x] FFmpeg.wasm **evaluado y descartado**: unos 30 MB de núcleo WebAssembly y, en su versión multihilo, aislamiento cross-origin (COOP/COEP). Se usan APIs nativas del navegador + `gifenc`/`gifuct-js` (decenas de kB).
- [x] Límites: 200 MB audio, 1 GB vídeo; los formatos que el navegador no decodifica muestran un error claro.

**Evidencia:** `src/tools/__tests__/media.test.ts`, `e2e/tools-phase7.spec.ts` (MP4, WebM, WAV, MP3, GIF).

### Validación conjunta fases 3–7 (2026-12-04)

| Comprobación | Resultado |
|---|---|
| Catálogo | 82/82 herramientas `TESTED`; ninguna `PLANNED` |
| Typecheck + ESLint | 0 errores, 0 avisos |
| Vitest | 318 superados, 1 omitido (19 archivos) — incluye montaje de las 82 herramientas |
| Playwright | 290 superados, 1 omitido por diseño (teclado en móvil); escritorio, tablet y móvil; axe WCAG 2.2 AA sin violaciones |
| Build | OK; `sitemap.xml` con 97 URL generado desde el catálogo |
| Rendimiento | Dashboard sin librerías de procesamiento; cada herramienta en su propio chunk |
| `npm audit --omit=dev` | 0 vulnerabilidades |

### Problemas encontrados y resueltos

- Estado de la herramienta conservado al navegar entre herramientas → `ToolRunner` con `key={tool.id}`.
- pdf-lib aceptaba PDF truncados → validación de páginas al cargar.
- Renders concurrentes de pdf.js en el mismo canvas → render cancelable sobre canvas fuera de pantalla.
- Signo menos (U+2212) fuera de WinAnsi en PDF generados → saneado `safeText`.
- Superposición del recortador oscurecía la página → 4 capas en lugar de `box-shadow`.
- Test E2E de favoritos inestable → espera explícita de la escritura en IndexedDB.

## Fase 8 — Optimización

- [ ] Auditoría manual de accesibilidad WCAG 2.2 AA (lector de pantalla).
- [ ] Optimización de Core Web Vitals.
- [x] Sitemap generado desde el catálogo en cada build (adelantado).
- [ ] SEO: datos estructurados, prerender si procede.
- [ ] PWA, si aporta valor.
- [ ] Internacionalización y selector de idioma.
- [ ] Auditoría de seguridad.

## Fase 9 — Lanzamiento

- [x] Proveedor: GitHub Pages con GitHub Actions (CI + despliegue); alternativa FTP/Apache con `.htaccess`. Ambos verificados en local (2026-12-10).
- [ ] Primer push a `Idexa-Formacion/idexa-tools`, activar Pages (Source: GitHub Actions) y comprobar el despliegue.
- [ ] Dominio `tools.idexaformacion.com`: CNAME en el DNS y HTTPS en Pages.
- [ ] Activar HTTPS y cabeceras/CSP (`SECURITY.md`).
- [ ] Verificar dominio canónico.
- [ ] Verificar rutas profundas y fallback SPA.
- [ ] Ejecutar suite completa.
- [ ] Revisar privacidad y textos legales.
- [ ] Publicar solo herramientas probadas.

## Riesgos y bloqueos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Identidad visual no validada | Rediseño de tokens y logo | Todo centralizado en `src/styles/index.css` y `Logo.tsx` |
| Hosting/DNS sin decidir | Retrasa el lanzamiento | App estática portable; requisitos en README |
| Herramientas pesadas (PDF, vídeo) | Tamaño y memoria | Carga bajo demanda + Web Workers; FFmpeg.wasm descartado; límites por tipo de archivo |
| Compatibilidad de formatos (AVIF, MOV) | Funciones no disponibles en algunos navegadores | Detección de soporte y avisos en la ficha técnica |
| Textos legales | Bloquea el lanzamiento | Página de privacidad técnica lista; falta revisión legal |

## Regla de progreso

Cada tarea debe registrar responsable, fecha, evidencia, pruebas y bloqueos cuando corresponda. Los estados de catálogo permitidos son `PLANNED`, `IN_PROGRESS`, `IMPLEMENTED`, `TESTED` y `RELEASED`.
