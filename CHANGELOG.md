# Changelog — Idexatools

Los cambios relevantes se documentan aquí. Formato inspirado en Keep a Changelog; versionado semántico.

## [Unreleased]

### Added — despliegue
- `.github/workflows/deploy.yml`: CI (tipos, lint, formato, tests, build, E2E) y publicación en GitHub Pages en cada push a `main`.
- `public/.htaccess` para Apache: rutas directas, HTTPS, 404 real, MIME `.mjs`/`.wasm`, cabeceras de seguridad y caché.
- `scripts/postbuild.mjs` (sustituye a `generate-sitemap.mjs`): sitemap, una página de entrada por ruta con título, descripción y canonical propios, y `404.html` con `noindex`.
- CSP insertada como `<meta>` en el build, con el hash del script inline calculado automáticamente.
- Ruta base configurable con `BASE_PATH` (Vite + `basename` del router).

### Fixed — SEO
- Todas las páginas declaraban la portada como canonical en el HTML inicial.

### Fixed
- Herramientas que fallaban al abrirse en un entorno local con `node_modules` desactualizado (dependencias de las fases 3–7 sin instalar).
- Error de carga de una herramienta: el botón «Reintentar» no podía funcionar (React cachea la importación fallida). Ahora se reconoce el fallo de carga del módulo, se explica y se ofrece «Recargar página».

### Added
- `scripts/check-deps.mjs`, ejecutado antes de `npm run dev` y `npm run build`: si faltan dependencias, se detiene y pide `npm install`.

## [0.2.0] — 2026-12-04

Fases 3 a 7 completadas: las 82 herramientas del catálogo son funcionales y están en estado `TESTED`. No desplegado.

### Added
- **Fase 3 (37):** texto, desarrollo, seguridad local, utilidades, diseño y contador para redes sociales.
- **Fase 4 (16):** imágenes (compresión, conversión, redimensionado, recorte, rotación, optimización, metadatos, eliminación de EXIF), ZIP, inspección de archivos e imágenes para redes sociales.
- **Fase 5 (9):** visor, unir, dividir, comprimir (sin pérdida o fuerte), extraer, rotar, reordenar, PDF a imágenes e imágenes a PDF.
- **Fase 6 (13):** CSV (visor, analizador, limpiador, conversiones), JSON (formateador, validador, visor) y documentos y calculadoras de empresa (facturas, recibos, gastos, margen, punto de equilibrio).
- **Fase 7 (6):** inspector y recorte de audio, metadatos y fotogramas de vídeo, vídeo a GIF y fotogramas de GIF.
- Kit común de herramientas (`src/components/tool-kit/`) y módulos compartidos (`src/tools/_shared/`): campos, copiar, descargar, lotes de imágenes, pipeline de imagen en Web Worker, utilidades PDF, CSV, audio, vídeo y GIF.
- `sitemap.xml` generado desde el catálogo en cada build (97 URL).
- 318 tests unitarios/integración (montaje de las 82 herramientas incluido) y 290 E2E con fixtures reales (JPG, PNG, WEBP, GIF, ZIP, PDF normal/cifrado/dañado, CSV Windows-1252, JSON, MP4, WebM, WAV, MP3).

### Changed
- Dashboard: cifras «herramientas / categorías / % en tu navegador»; se elimina la sección «Disponibles ahora» (todas lo están).
- Catálogo: el filtro de disponibilidad se oculta cuando no hay herramientas planificadas.
- Página de herramienta: herramienta a ancho completo y ficha técnica debajo.
- Privacidad: documentadas las librerías locales de PDF, el enlace externo opcional a OpenStreetMap y la opción de recordar los datos del emisor en facturas.

### Fixed
- Estado conservado al cambiar de herramienta (`ToolRunner` con `key`).
- PDF truncados aceptados por pdf-lib; renders concurrentes de pdf.js; signo menos no representable en PDF generados.
- Test E2E de favoritos inestable.

### Notes
- FFmpeg.wasm evaluado y descartado (tamaño y requisitos de aislamiento); multimedia con APIs nativas.
- Compatibilidad dependiente del navegador (AVIF, códecs de vídeo/audio) detectada en tiempo de ejecución y avisada en pantalla.

## [0.1.0] — 2026-12-04

Fases 0, 1 y 2 completadas. No desplegado.

### Added
- Proyecto Vite 8 + React 19 + TypeScript 6 estricto, Tailwind CSS 4, ESLint 9, Prettier, Vitest, Playwright.
- Sistema de diseño con tokens CSS, tema claro/oscuro/sistema sin parpadeo inicial e identidad provisional (paleta IDEXA, isotipo y favicon originales).
- Layout responsive: sidebar fija (escritorio), panel lateral (tablet/móvil), barra inferior (móvil), header y footer.
- Rutas `/`, `/tools`, `/tools/:slug`, `/category/:slug`, `/favorites`, `/recent`, `/settings`, `/privacy` y 404, con carga diferida, metadatos SEO por página y `robots.txt`.
- Catálogo basado en metadatos: 82 herramientas canónicas en 12 categorías, con estados honestos, enlaces cruzados y alias.
- Registro de implementaciones con carga diferida (`ToolRunner`) y contrato común de herramienta.
- Dashboard con cifras reales, Universal Drop, favoritos, recientes, más usadas (historial local), disponibles, destacadas, categorías y bloque de privacidad.
- Buscador global (Cmd+K / Ctrl+K) por nombre, nombre en inglés, categoría, etiquetas, extensión y formatos.
- Catálogo filtrable por texto, categoría y disponibilidad, con filtros en la URL.
- Favoritos e historial persistentes en IndexedDB; ajustes en localStorage; borrado y deshacer.
- Universal Drop: arrastrar, elegir, pegar (Ctrl/Cmd+V y Async Clipboard API); detección por firma binaria de 25 formatos; herramientas compatibles; traspaso en memoria a la herramienta elegida.
- Herramienta **Detector de tipo de archivo** (`TESTED`): formato real, MIME, coherencia de extensión, primeros bytes; informe JSON copiable y descargable.
- Notificaciones (sonner), ErrorBoundary por página y por herramienta, página de error de ruta.
- 84 tests unitarios/integración y 72 E2E (escritorio, tablet, móvil) con auditoría axe WCAG 2.2 AA.
- Script `npm run catalog:table` para generar el inventario de `TOOL_CATALOG.md`.

### Notes
- Solo `file-type-detector` es ejecutable; las 81 restantes figuran como «Próximamente» sin simular funcionalidad.
- Hosting, DNS, identidad visual final, textos legales y contacto corporativo pendientes de verificación.

## [0.0.0] — 2026-12-04

### Added
- Definición inicial del producto, especificación maestra, catálogo propuesto y roadmap por fases.
