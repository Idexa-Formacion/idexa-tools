# Idexatools — Instrucciones maestras del proyecto

> **Producto:** Idexatools  
> **Organización:** IDEXA Formación  
> **Dominio canónico:** https://tools.idexaformacion.com  
> **Estado:** Especificación inicial  
> **Idioma inicial:** Español  
> **Principio rector:** herramientas útiles, rápidas y privadas, preferentemente procesadas en el navegador.

## 1. Misión

Construir una plataforma web multifunción que reúna herramientas online para profesionales, empresas, estudiantes y desarrolladores. La experiencia puede tomar como referencia conceptual la organización y facilidad de uso de Jellykit (https://jellykit.site/), pero Idexatools debe tener identidad, código, textos, diseño y arquitectura propios.

No copiar código fuente, marca, logotipos, textos ni elementos protegidos de terceros. La referencia sirve para estudiar patrones de navegación, descubrimiento y ejecución de herramientas.

**Propuesta de valor:** «Herramientas online útiles, rápidas y privadas. Todo desde tu navegador».

## 2. Identidad y dominio

- Nombre del producto: **Idexatools**.
- Organización propietaria: **IDEXA Formación**.
- Dominio canónico: `https://tools.idexaformacion.com`.
- Firma corporativa recomendada: «Idexatools by IDEXA Formación».
- Mantener la aplicación técnicamente independiente de la web corporativa principal.
- No inventar colores, logotipos ni manuales de marca de IDEXA. Buscar primero recursos de marca disponibles en el repositorio o facilitados por el usuario; si no existen, proponer una identidad provisional claramente identificada como pendiente de validación.
- Preparar favicon, logotipo textual y sistema de iconos originales.

## 3. Modo de trabajo obligatorio

Actúa como Principal Software Architect, Senior Frontend Engineer, UX/UI Designer y responsable de calidad.

Antes de implementar:
1. Inspecciona el repositorio y su estado.
2. Lee esta especificación y la documentación relacionada.
3. Comprueba los recursos de marca disponibles.
4. Analiza la referencia pública y registra únicamente comportamientos observados. Diferencia hechos, inferencias y decisiones propuestas.
5. Propón decisiones técnicas mantenibles y documenta sus motivos.

Durante el desarrollo:
- Trabaja por fases pequeñas y verificables.
- No sobrescribas código existente sin entenderlo.
- Evita componentes monolíticos y duplicación.
- No presentes como funcional una herramienta que no ejecute realmente su operación.
- No uses botones decorativos, datos ficticios ni acciones vacías.
- Ejecuta pruebas después de cada cambio relevante.
- Actualiza `ROADMAP.md`, `TOOL_CATALOG.md` y `CHANGELOG.md`.
- Si una decisión no está especificada, elige la opción más sencilla, segura y mantenible. Pregunta solo si la decisión afecta de forma sustancial al producto o requiere información que no está disponible.

## 4. Investigación de referencia

Referencia conceptual: https://jellykit.site/

Investiga, cuando sea posible:
- Página principal y estructura de navegación.
- Categorías y catálogo.
- Buscador global.
- Favoritos e historial.
- Flujo de apertura y uso de herramientas.
- Carga, previsualización, procesamiento y descarga de archivos.
- Estados de error, vacío, carga y éxito.
- Adaptación móvil y accesibilidad.

No afirmes haber inspeccionado una sección o comportamiento si no has podido acceder a él. No inventes cifras de catálogo ni funcionalidades no verificadas.

Entrega una breve matriz con:
- Elemento observado.
- Evidencia o URL.
- Comportamiento.
- Decisión equivalente para Idexatools.
- Estado: observado / inferido / pendiente.

## 5. Experiencia y arquitectura funcional

### 5.1 Dashboard
Debe incluir:
- Sidebar persistente en escritorio y navegación adaptable en móvil.
- Marca Idexatools.
- Buscador global.
- Selector de idioma cuando esté habilitado.
- Acceso a favoritos e historial.
- Área de bienvenida y propuesta de valor.
- Zona Universal Drop para arrastrar archivos.
- Herramientas destacadas y populares.
- Navegación por categorías.
- Footer con privacidad, información y contacto corporativo.

### 5.2 Rutas iniciales
- `/`
- `/tools`
- `/tools/:slug`
- `/category/:slug`
- `/favorites`
- `/recent`
- `/settings`
- `/privacy`

Las rutas deben ser legibles, estables y aptas para SEO. Evita rutas que expongan nombres de archivos privados.

### 5.3 Categorías
1. Images
2. PDF
3. Data
4. Developer
5. Text
6. Design
7. Files
8. Utilities
9. Business
10. Social
11. Security
12. Media

Los nombres visibles deben estar traducidos al español en la interfaz inicial. Mantén identificadores internos estables.

### 5.4 Universal Drop
Permitir seleccionar y arrastrar archivos, y pegar imágenes cuando el navegador lo soporte. Detectar tipos usando MIME, extensión y, cuando proceda, firma binaria. No confiar solo en la extensión. Mostrar herramientas compatibles y permitir que el usuario elija antes de procesar.

Tipos iniciales: JPG, PNG, WEBP, AVIF, SVG, GIF, PDF, CSV, JSON, XML, TXT, ZIP, MP3, WAV, MP4, MOV y fuentes tipográficas. La compatibilidad real dependerá del navegador y de las librerías implementadas.

## 6. Catálogo de herramientas

El catálogo debe estar basado en metadatos y ser ampliable sin modificar el núcleo. Cada registro incluirá:
- ID y slug únicos.
- Nombre y descripción.
- Categoría y etiquetas.
- Estado de implementación.
- Formatos de entrada y salida.
- Compatibilidad de navegador.
- Dependencias.
- Componente de interfaz.
- Función de procesamiento.
- Indicador de procesamiento local.
- Documentación y pruebas asociadas.

Estados permitidos:
- `PLANNED`
- `IN_PROGRESS`
- `IMPLEMENTED`
- `TESTED`
- `RELEASED`

Una tarjeta no equivale a una herramienta funcional. Para pasar a `TESTED` debe existir una prueba que verifique el resultado real. Para `RELEASED` debe cumplir además los criterios de seguridad, UX y documentación.

### 6.1 Catálogo inicial propuesto

**Images**
- Image Compressor
- Image Converter
- Image Resizer
- Image Cropper
- Image Rotator
- Image Optimizer
- Image Metadata Viewer
- EXIF Remover
- Images to PDF

**PDF**
- PDF Merger
- PDF Splitter
- PDF Compressor
- PDF Viewer
- PDF Page Extractor
- PDF Page Rotator
- PDF Page Reorder
- PDF to Images
- Images to PDF

**Data**
- CSV Viewer
- CSV Analyzer
- CSV Cleaner
- CSV to JSON
- JSON to CSV
- JSON Formatter
- JSON Validator
- JSON Viewer

**Developer**
- Regex Tester
- Diff Checker
- JWT Decoder
- Base64 Encoder / Decoder
- URL Encoder / Decoder
- HTML Encoder / Decoder
- Hash Generator
- UUID Generator
- Timestamp Converter
- SQL Formatter
- YAML Formatter

**Text**
- Word Counter
- Character Counter
- Text Cleaner
- Markdown Editor
- Markdown Preview
- Text Diff
- Remove Duplicate Lines
- Sort Lines
- Reading Time Calculator

**Design**
- Color Picker
- Gradient Generator
- Palette Generator
- CSS Box Shadow Generator
- Border Radius Generator
- Contrast Checker
- Typography Scale Generator

**Files**
- ZIP Creator
- ZIP Extractor
- File Inspector
- File Type Detector
- File Metadata Viewer

**Utilities**
- Calculator
- Unit Converter
- QR Code Generator
- Aspect Ratio Calculator
- Percentage Calculator

**Business**
- Invoice Generator
- Receipt Generator
- Expense Report Generator
- Profit Margin Calculator
- Break-even Calculator

**Social**
- Social Image Maker
- Instagram Image Resizer
- LinkedIn Image Resizer
- YouTube Thumbnail Generator
- Social Character Counter

**Security**
- Password Generator
- Passphrase Generator
- Random String Generator
- Secret Key Generator
- Text Redactor
- JWT Inspector

**Media**
- Audio Inspector
- Audio Trimmer
- Video Frame Extractor
- Video to GIF
- GIF Frame Extractor
- Video Metadata Viewer

Este catálogo es una propuesta inicial, no una afirmación de que todas las herramientas estén ya implementadas. Resolver duplicidades semánticas (por ejemplo, JWT Decoder / Inspector e Images to PDF en dos categorías) mediante una herramienta canónica y enlaces cruzados.

## 7. Stack tecnológico preferente

Evaluar y confirmar antes de instalar:
- React + TypeScript.
- Vite.
- Tailwind CSS.
- shadcn/ui.
- Lucide.
- React Router.
- Zustand o Context API, según complejidad.
- IndexedDB para preferencias o datos locales que lo necesiten.
- Web Workers para operaciones pesadas.
- Playwright para E2E.

Librerías a evaluar según herramienta:
- `pdf-lib`, PDF.js.
- `JSZip`.
- `PapaParse`.
- `Zod`.
- CodeMirror o Monaco Editor.
- `diff`.
- Web Crypto API preferentemente frente a dependencias criptográficas.
- `qrcode`.
- Comlink.
- FFmpeg.wasm solo si el coste de descarga, memoria y compatibilidad está justificado.

No instalar librerías indiscriminadamente. Verificar mantenimiento, licencia, tamaño, compatibilidad, seguridad y rendimiento. Mantener dependencias bajo demanda mediante imports dinámicos.

## 8. Principios de privacidad y seguridad

Objetivo por defecto: **los archivos del usuario no abandonan su dispositivo**.

- Procesamiento local mediante APIs del navegador y librerías WASM cuando proceda.
- No subir archivos a servidores.
- No enviar contenido de archivos a analítica ni servicios externos.
- No usar IA en la nube para procesar archivos.
- No almacenar archivos originales en IndexedDB salvo necesidad explícita y consentimiento claro.
- El historial puede guardar nombre de herramienta y fecha, pero no contenido ni nombres de archivo por defecto.
- Usar Web Crypto API para operaciones criptográficas.
- Revocar `ObjectURL` y liberar recursos.
- Limitar tamaño de archivo y consumo de memoria.
- Validar MIME, extensión y firma cuando proceda.
- Sanitizar HTML y SVG antes de renderizar.
- Evitar XSS, inyección y ejecución de contenido no confiable.
- Definir Content Security Policy (CSP), cabeceras seguras y política de dependencias.
- No prometer privacidad absoluta: explicar claramente las excepciones técnicas, telemetría y recursos de terceros.
- Si una función requiere un servicio externo, marcarla como excepción, pedir consentimiento y no etiquetarla como procesamiento 100 % local.

## 9. Diseño visual y accesibilidad

Crear un sistema visual propio para Idexatools:
- Minimalista, moderno, profesional y funcional.
- Jerarquía clara y densidad equilibrada.
- Light mode y dark mode.
- Tipografía legible.
- Escala consistente de espaciado, radios, bordes y sombras.
- Iconografía Lucide coherente.
- Tarjetas, formularios, diálogos, notificaciones y estados reutilizables.
- Responsive para escritorio, tablet y móvil.
- WCAG 2.2 AA como objetivo.
- Navegación por teclado y focus visible.
- Contraste suficiente, etiquetas accesibles y mensajes comprensibles.
- Respetar `prefers-reduced-motion`.

No imitar literalmente la identidad visual de Jellykit. No inventar manual de marca de IDEXA.

## 10. Buscador, favoritos e historial

### Buscador
Buscar por nombre, categoría, descripción, etiquetas, extensión y formatos. Incluir resultados instantáneos, navegación por teclado y estados sin resultados.

Atajo: `Cmd+K` en macOS y `Ctrl+K` en Windows/Linux. No interceptar atajos cuando el usuario está escribiendo en un campo editable, salvo que el comportamiento esté diseñado expresamente.

### Favoritos
Permitir marcar y desmarcar herramientas, con persistencia local y vista independiente.

### Historial
Registrar herramientas utilizadas y fecha. No guardar contenido de archivos. Permitir borrar el historial y explicar qué se conserva.

## 11. Componentes y organización

Diseñar componentes reutilizables, como mínimo:
- `App`
- `AppLayout`
- `Sidebar`
- `Header`
- `GlobalSearch`
- `UniversalDrop`
- `Dashboard`
- `CategoryPage`
- `ToolPage`
- `ToolCard`
- `ToolRunner`
- `FavoriteButton`
- `RecentTools`
- `FileUploader`
- `FilePreview`
- `ProcessingStatus`
- `DownloadButton`
- `Settings`
- `ThemeProvider`

Separar catálogo, lógica de procesamiento, interfaz y pruebas. Evitar un único componente con condicionales para todas las herramientas. Cada herramienta debe implementar contratos comunes y poder cargarse de forma diferida.

## 12. Calidad y pruebas

- TypeScript estricto.
- ESLint y Prettier.
- Tests unitarios para funciones puras.
- Tests de integración para flujos de herramienta.
- Playwright para flujos E2E críticos.
- Pruebas con archivos válidos, inválidos, vacíos y grandes.
- Pruebas de entrada/salida que verifiquen el resultado, no solo que no haya errores.
- Pruebas responsive y de accesibilidad.
- Pruebas de memoria y rendimiento para operaciones pesadas.
- Verificar compatibilidad de navegadores y documentar limitaciones.

Criterio: una herramienta no se considera terminada hasta que su operación produce el resultado esperado y se puede descargar o copiar correctamente.

## 13. SEO y rendimiento

- Metadatos únicos por página.
- Open Graph con identidad Idexatools.
- Canonical bajo `https://tools.idexaformacion.com`.
- Sitemap y robots.txt.
- Datos estructurados cuando sean apropiados y veraces.
- Code splitting y lazy loading.
- Importación dinámica de dependencias pesadas.
- No cargar librerías de procesamiento en la home.
- Optimizar Core Web Vitals.
- No indexar estados internos, resultados privados ni rutas temporales.

## 14. Despliegue

Preparar el despliegue en `tools.idexaformacion.com`:
- Documentar proveedor y proceso de build/deploy.
- Documentar DNS requerido según proveedor, sin inventar registros antes de conocerlo.
- Configurar HTTPS y redirección a HTTPS.
- Configurar dominio canónico y fallback de SPA para rutas.
- Configurar cabeceras de seguridad y CSP.
- Verificar rutas profundas, assets y caché.
- Separar entornos local, preview y producción.
- No guardar secretos en el repositorio.
- Mantener independiente el ciclo de despliegue de la web corporativa.

No asumir que el DNS o el hosting están configurados. Marcar esos puntos como pendientes hasta su verificación.

## 15. Fases de desarrollo

### Fase 0 — Descubrimiento
Auditoría de referencia, requisitos, identidad visual y decisiones arquitectónicas.

### Fase 1 — Fundamentos
Repositorio, configuración, routing, diseño base, tokens y componentes comunes.

### Fase 2 — Experiencia principal
Dashboard, categorías, buscador, favoritos, historial y Universal Drop.

### Fase 3 — Primer grupo funcional
Herramientas de texto, desarrollo, seguridad y utilidades de baja complejidad.

### Fase 4 — Archivos e imágenes
Imágenes, metadatos, ZIP y procesamiento local.

### Fase 5 — PDF
Visualización, unión, división, extracción y rotación.

### Fase 6 — Data y Business
CSV, JSON, cálculos y documentos generados localmente.

### Fase 7 — Multimedia
Audio, vídeo y GIF, tras evaluar compatibilidad y coste de WASM.

### Fase 8 — Optimización
Accesibilidad, rendimiento, SEO, PWA y traducciones.

### Fase 9 — Auditoría y lanzamiento
Pruebas completas, revisión de privacidad, despliegue y documentación.

Cada fase debe tener tareas, entregables, dependencias y criterios de aceptación objetivos. No avanzar por número de fases: avanzar cuando se cumplan los criterios.

## 16. Criterios de aceptación del MVP

El MVP estará listo cuando:
- La aplicación cargue correctamente en escritorio y móvil.
- Las rutas principales funcionen directamente y al refrescar.
- Las categorías y el buscador muestren datos reales del catálogo.
- Favoritos e historial persistan localmente.
- Universal Drop identifique correctamente los formatos soportados y no procese automáticamente sin informar al usuario.
- Exista un primer conjunto de herramientas completamente funcional.
- Cada herramienta publicada tenga pruebas de entrada/salida.
- Los archivos procesados permanezcan localmente cuando así se anuncie.
- No existan botones sin acción ni estados engañosos.
- Se hayan ejecutado pruebas de accesibilidad, seguridad básica y rendimiento.
- La documentación refleje el estado real.
- El despliegue en el dominio esté verificado antes de anunciarlo como disponible.

## 17. Entregables documentales

Mantener:
- `instruction.md` — especificación rectora.
- `README.md` — instalación, desarrollo y visión general.
- `ARCHITECTURE.md` — arquitectura y decisiones.
- `ROADMAP.md` — fases, hitos y progreso.
- `CHANGELOG.md` — cambios por versión.
- `TOOL_CATALOG.md` — catálogo y estado de cada herramienta.
- `SECURITY.md` — modelo de seguridad y privacidad.
- `CONTRIBUTING.md` — normas de contribución.

## 18. Primera tarea de Claude Cowork

En la primera ejecución:
1. Inspecciona el directorio.
2. Investiga Jellykit según el apartado 4.
3. Comprueba si hay activos de marca de IDEXA disponibles.
4. Define arquitectura y stack con justificación.
5. Genera los documentos indicados.
6. Crea un catálogo inicial con estados honestos.
7. Registra riesgos, decisiones pendientes y preguntas bloqueantes.
8. No construyas todavía una aplicación incompleta si el encargo es preparar documentación.

Crea físicamente los archivos en el directorio de trabajo. Al finalizar, resume qué se ha inspeccionado, qué documentos se han creado, las decisiones tomadas, los puntos pendientes y los siguientes pasos.

**Resultado esperado:** una guía ejecutable, coherente y verificable para desarrollar Idexatools en `tools.idexaformacion.com`.

## 19. Addendum — decisiones adoptadas durante la implementación (2026-12-04)

Estas decisiones complementan la especificación sin contradecirla. El detalle está en `ARCHITECTURE.md` § Decisiones adoptadas.

- **Stack confirmado:** React 19, TypeScript 6 estricto, Vite 8, Tailwind CSS 4, componentes estilo shadcn/ui escritos a mano + Radix Dialog, Lucide, React Router 8, Zustand 5, IndexedDB (`idb-keyval`), cmdk, sonner; Vitest, Playwright y axe. ESLint 9 por compatibilidad de `eslint-plugin-jsx-a11y`.
- **Catálogo canónico de 82 herramientas:** `images-to-pdf`, `jwt-decoder` (alias `jwt-inspector`) y `diff-checker` (alias `text-diff`) resuelven las duplicidades de §6.1 con `alsoIn` y alias que redirigen.
- **Slugs de categoría en español** (`/category/imagenes`); los ids internos de §5.3 siguen siendo estables y también se aceptan en la URL.
- **Contrato de herramienta:** metadatos en `src/catalog/tools/*.ts`, implementación en `src/tools/<id>/` con `ToolComponentProps { tool, initialFiles, onRun }` y registro en `src/catalog/implementations.ts`. Un test exige coherencia entre estado ejecutable e implementación registrada.
- **Historial:** se registra al ejecutar una herramienta (`onRun`), no al visitar su página.
- **Detector de tipo de archivo** adelantado a la Fase 2 por compartir motor con Universal Drop.
- **Identidad provisional:** paleta de la guía de navegación de IDEXA facilitada por el usuario; isotipo original. Pendiente de validación.

### Fases 3–7 (v0.2.0, 2026-12-04)

- **82/82 herramientas `TESTED`.** Ninguna simulada; cada una con pruebas de entrada/salida y montaje verificado.
- **Arquitectura ampliada:** kit común `src/components/tool-kit/`, módulos compartidos `src/tools/_shared/` y utilidades `src/lib/`. Ninguno se importa desde el dashboard.
- **Imágenes en Web Worker** (OffscreenCanvas) con alternativa en hilo principal; eliminación de metadatos sin recodificar.
- **PDF:** `pdf-lib` para editar y `pdfjs-dist` para visualizar/rasterizar; recursos de pdf.js servidos desde el propio origen (`public/vendor/pdfjs`, generado en build).
- **Multimedia sin FFmpeg.wasm:** APIs nativas + `gifenc`/`gifuct-js`; el recorte de audio exporta WAV.
- **Límites por tipo de archivo** y protecciones (zip bomb, regex con timeout, DOMPurify) documentados en `SECURITY.md`.
- **Sitemap** generado desde el catálogo en cada build (adelantado de la Fase 8).
