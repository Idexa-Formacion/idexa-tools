# Roadmap — Idexatools

## Estado general

**Fase actual:** Fases 0, 1 y 2 completadas (v0.1.0, 2026-12-04). Siguiente: **Fase 3 — Primer grupo funcional** (no iniciada).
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

## Fase 3 — Primer grupo funcional (siguiente)

- [ ] Herramientas de texto.
- [ ] Herramientas de desarrollo.
- [ ] Herramientas de seguridad local (Web Crypto).
- [ ] Utilidades básicas.
- [ ] Diseño de baja complejidad (color, contraste, sombras…).

**Aceptación:** cada herramienta publicada produce resultados correctos y dispone de pruebas de entrada/salida.

## Fase 4 — Archivos e imágenes

- [ ] Compresión y conversión de imágenes.
- [ ] Redimensionado y recorte.
- [ ] Inspección y eliminación de metadatos.
- [ ] ZIP creator/extractor.
- [ ] Imágenes para redes sociales.
- [ ] Límites de tamaño y gestión de memoria (Web Workers).

**Aceptación:** pruebas con archivos válidos, inválidos y grandes dentro de los límites definidos.

## Fase 5 — PDF

- [ ] Visor.
- [ ] Unión y división.
- [ ] Extracción, rotación y reordenación.
- [ ] Conversión a imágenes e imágenes a PDF.
- [ ] Pruebas con PDF protegidos, dañados y grandes.

**Aceptación:** operaciones verificadas y limitaciones documentadas.

## Fase 6 — Data y Business

- [ ] CSV viewer/analyzer/cleaner.
- [ ] Conversión CSV/JSON y herramientas JSON.
- [ ] Generadores de documentos.
- [ ] Calculadoras empresariales.

**Aceptación:** resultados reproducibles y casos límite cubiertos.

## Fase 7 — Multimedia

- [ ] Inspección y recorte de audio.
- [ ] Extracción de fotogramas.
- [ ] GIF.
- [ ] Evaluar FFmpeg.wasm.
- [ ] Medir memoria y tiempos.

**Aceptación:** compatibilidad y costes de descarga transparentes.

## Fase 8 — Optimización

- [ ] Auditoría manual de accesibilidad WCAG 2.2 AA (lector de pantalla).
- [ ] Optimización de Core Web Vitals.
- [ ] SEO: sitemap generado desde el catálogo, datos estructurados, prerender si procede.
- [ ] PWA, si aporta valor.
- [ ] Internacionalización y selector de idioma.
- [ ] Auditoría de seguridad.

## Fase 9 — Lanzamiento

- [ ] Elegir proveedor; configurar hosting y DNS.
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
| Herramientas pesadas (PDF, vídeo) | Tamaño y memoria | Carga bajo demanda + Web Workers; evaluar coste antes de FFmpeg.wasm |
| Compatibilidad de formatos (AVIF, MOV) | Funciones no disponibles en algunos navegadores | Detección de soporte y avisos en la ficha técnica |
| Textos legales | Bloquea el lanzamiento | Página de privacidad técnica lista; falta revisión legal |

## Regla de progreso

Cada tarea debe registrar responsable, fecha, evidencia, pruebas y bloqueos cuando corresponda. Los estados de catálogo permitidos son `PLANNED`, `IN_PROGRESS`, `IMPLEMENTED`, `TESTED` y `RELEASED`.
