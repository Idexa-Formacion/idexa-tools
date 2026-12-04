# Idexatools

**Idexatools** es la plataforma de herramientas online de **IDEXA Formación**: herramientas útiles, rápidas y privadas, procesadas en el navegador.

- Sitio previsto: https://tools.idexaformacion.com (no desplegado todavía)
- Idioma inicial: español
- Versión: 0.2.0 — Fases 1 a 7 completadas: 82 herramientas funcionales y probadas

## Estado

| Área | Estado |
|---|---|
| Aplicación base, diseño, routing, layout | ✅ Funcional y probada |
| Dashboard, categorías, catálogo, buscador (Cmd/Ctrl+K) | ✅ Funcional y probado |
| Favoritos e historial persistentes (IndexedDB) | ✅ Funcional y probado |
| Universal Drop (detección por firma binaria) | ✅ Funcional y probado |
| Herramientas disponibles | **82 de 82** en estado `TESTED` (imágenes, PDF, datos, desarrollo, texto, diseño, archivos, utilidades, empresa, redes sociales, seguridad, multimedia) |
| Procesamiento | 100 % en el navegador; librerías cargadas solo al abrir cada herramienta |
| Pruebas | 318 unitarias/integración y 290 E2E (escritorio, tablet, móvil, axe WCAG 2.2 AA) |
| SEO | `sitemap.xml` generado en el build (97 URL) |
| Hosting, DNS, dominio | ⏳ Pendiente de decidir y verificar |
| Identidad visual | ⏳ Provisional, pendiente de validación de marca |

Consulta `ROADMAP.md` y `TOOL_CATALOG.md` para el detalle.

## Requisitos

- Node.js ≥ 22 (ver `.nvmrc`) y npm ≥ 10.

## Instalación y desarrollo

```bash
npm install
npm run dev          # http://localhost:5173
```

**Después de cada actualización del código, ejecuta `npm install` de nuevo**: las fases añaden librerías. `npm run dev` y `npm run build` comprueban antes de arrancar que no falte ninguna. Si Vite sigue mostrando «Outdated Optimize Dep» tras instalar, reinicia el servidor con `npx vite --force`.

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Comprobación de dependencias + typecheck (`tsc -b`) + build de producción en `dist/` + `sitemap.xml` |
| `npm run preview` | Sirve `dist/` en http://localhost:4173 |
| `npm run lint` | ESLint (TypeScript estricto, React Hooks, jsx-a11y) |
| `npm run format` / `format:check` | Prettier (con orden de clases Tailwind) |
| `npm run test` | Tests unitarios y de integración (Vitest + Testing Library) |
| `npm run test:e2e` | E2E con Playwright en escritorio, tablet y móvil, con auditoría axe (WCAG 2.2 AA) |
| `npm run check` | typecheck + lint + test + build |
| `npm run catalog:table` | Genera la tabla de `TOOL_CATALOG.md` desde los metadatos reales |

### Playwright

La primera vez: `npx playwright install chromium`. Para usar un Chrome ya instalado:

```bash
PLAYWRIGHT_CHROMIUM_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run test:e2e
```

## Estructura

```text
src/
├── app/            Router y rutas
├── catalog/        Catálogo basado en metadatos
│   ├── tools/      Un archivo por categoría (añadir herramientas aquí)
│   ├── implementations.ts  Registro id → import dinámico
│   ├── registry.ts / search.ts / categories.ts / types.ts
├── components/     UI compartida (ui, layout, tools, search, drop, files, feedback)
├── features/       Estado y lógica: favoritos, historial, ajustes, Universal Drop, detección de archivos
├── pages/          Páginas (una por ruta, cargadas de forma diferida)
├── tools/<id>/     Implementación de cada herramienta (chunk independiente)
├── styles/         Tailwind v4 + design tokens
└── test/           Setup y utilidades de test
e2e/                Pruebas Playwright
scripts/            Utilidades (tabla del catálogo)
```

Cómo añadir una herramienta: ver `CONTRIBUTING.md`.

## Despliegue (pendiente)

El proveedor no está decidido. Requisitos para cualquier hosting estático:

1. Build: `npm ci && npm run build`; publicar `dist/`.
2. **Fallback SPA**: toda ruta desconocida debe servir `index.html` (p. ej. `/tools/file-type-detector` al refrescar).
3. HTTPS obligatorio con redirección desde HTTP; dominio canónico `tools.idexaformacion.com`.
4. Cabeceras de seguridad y CSP: ver `SECURITY.md`.
5. Caché: `assets/*` (con hash) `Cache-Control: public, max-age=31536000, immutable`; `index.html` sin caché.

No se han hecho cambios de DNS ni de producción. Los registros DNS se documentarán cuando se elija proveedor.

## Documentación

- [`instruction.md`](./instruction.md) — especificación rectora.
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — arquitectura, stack y decisiones.
- [`ROADMAP.md`](./ROADMAP.md) — fases, criterios y progreso.
- [`TOOL_CATALOG.md`](./TOOL_CATALOG.md) — catálogo y estado real.
- [`SECURITY.md`](./SECURITY.md) — privacidad, seguridad y CSP.
- [`CONTRIBUTING.md`](./CONTRIBUTING.md) — normas y cómo añadir herramientas.
- [`CHANGELOG.md`](./CHANGELOG.md) — cambios por versión.
