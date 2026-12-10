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
| Hosting | FTP en servidor Apache de IDEXA; paquete y `.htaccess` verificados en local. Publicación en `tools.idexaformacion.com` pendiente de comprobar tras la subida |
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

## Despliegue por FTP (Apache)

```bash
npm install
npm run build        # genera dist/ (incluye .htaccess, sitemap y una página por ruta)
```

1. Sube **el contenido** de `dist/` (no la carpeta) a la raíz del subdominio `tools.idexaformacion.com`, incluido el archivo oculto `.htaccess`.
2. Sube primero `assets/` y `vendor/` y por último los `.html`: así nadie carga una página que apunte a archivos aún no subidos.
3. En cada versión nueva puedes borrar los archivos antiguos de `assets/` después de subir los nuevos (los nombres llevan hash).

`.htaccess` (requiere `mod_rewrite`): enlaces directos a cada ruta sin 404, redirección a HTTPS, 404 real para rutas inexistentes, tipos MIME de `.mjs`/`.wasm` (imprescindibles para el visor de PDF), cabeceras de seguridad y caché larga para `assets/`. La CSP va como `<meta>` en el HTML; `frame-ancestors` va como cabecera.

Verificado en Apache 2.4 local (2026-12-10): rutas, 404, HTTPS, MIME, cabeceras, las 82 herramientas sin errores de consola ni bloqueos de CSP y E2E de imágenes, PDF y multimedia.

Para publicar bajo una subcarpeta (p. ej. `/idexa-tools/`): `BASE_PATH=/idexa-tools/ npm run build` (el `.htaccess` asume la raíz del dominio).

## Documentación

- [`instruction.md`](./instruction.md) — especificación rectora.
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — arquitectura, stack y decisiones.
- [`ROADMAP.md`](./ROADMAP.md) — fases, criterios y progreso.
- [`TOOL_CATALOG.md`](./TOOL_CATALOG.md) — catálogo y estado real.
- [`SECURITY.md`](./SECURITY.md) — privacidad, seguridad y CSP.
- [`CONTRIBUTING.md`](./CONTRIBUTING.md) — normas y cómo añadir herramientas.
- [`CHANGELOG.md`](./CHANGELOG.md) — cambios por versión.
