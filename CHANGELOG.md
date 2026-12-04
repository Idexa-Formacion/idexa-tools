# Changelog — Idexatools

Los cambios relevantes se documentan aquí. Formato inspirado en Keep a Changelog; versionado semántico.

## [Unreleased]

Nada todavía. Siguiente: Fase 3 (primer grupo funcional de herramientas).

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
