# Seguridad y privacidad — Idexatools

## Compromiso de producto

Idexatools debe procesar los archivos localmente por defecto. No afirmar que los archivos nunca salen del dispositivo sin verificar el flujo completo, incluidas dependencias y servicios externos.

## Requisitos

### Archivos
- Validar tipo, tamaño y estructura cuando proceda.
- No confiar únicamente en el nombre o extensión.
- Tratar todos los archivos como entrada no confiable.
- No ejecutar contenido recibido.
- Evitar renderizar HTML/SVG sin sanitización.
- Limitar recursos para prevenir agotamiento de memoria.
- Revocar Object URLs y liberar recursos.

### Datos locales
- No guardar archivos originales por defecto.
- Guardar solo preferencias, favoritos e historial mínimo.
- Permitir borrar historial y preferencias.
- No enviar contenidos a analítica, logs ni telemetría.

### Criptografía
- Preferir Web Crypto API.
- No inventar seguridad criptográfica propia.
- Explicar si una herramienta genera valores aleatorios criptográficamente seguros o no.
- No enviar contraseñas, tokens ni secretos a servicios externos.

### Aplicación web
- Prevenir XSS y otras inyecciones.
- Configurar CSP y cabeceras seguras.
- Revisar dependencias, licencias y vulnerabilidades.
- No incluir secretos en el frontend ni en el repositorio.
- Mantener HTTPS en producción.

## Transparencia

Cada herramienta debe indicar:
- Si procesa localmente.
- Si utiliza recursos de terceros.
- Qué datos conserva, si conserva alguno.
- Limitaciones conocidas.
- Tamaño máximo recomendado.

Si una función requiere procesamiento remoto, debe identificarse claramente y solicitar consentimiento antes de transmitir datos.

## Medidas implementadas (v0.2.0)

| Medida | Dónde |
|---|---|
| Sin backend; ningún archivo sale del navegador | Arquitectura (SPA estática) |
| Detección por firma binaria, contenido y extensión; nunca solo por extensión | `src/features/files/detect.ts` |
| Lectura acotada: solo los primeros 4 KB para detectar el tipo | `SNIFF_BYTES` |
| Límites: 20 archivos y 200 MB por archivo en Universal Drop | `useUniversalDrop.ts`, `DEFAULT_MAX_FILE_SIZE` |
| Contenido de archivos nunca renderizado como HTML; nombres mostrados como texto (React escapa) | Componentes |
| Archivos traspasados solo en memoria, nunca persistidos | `features/drop/store.ts` |
| Historial: solo `toolId`, fecha y número de usos (verificado por test) | `features/history/store.ts`, `stores.test.ts` |
| Historial desactivable; historial y favoritos borrables | `/settings`, `/recent`, `/favorites` |
| Object URLs revocados tras la descarga | `DownloadButton.tsx` |
| Sin analítica, cookies de seguimiento, fuentes ni recursos de terceros | `index.html` (la app solo pide recursos a su propio origen) |
| Errores solo en consola local | `ErrorBoundary.tsx` |
| Enlaces externos con `rel="noopener noreferrer"` | Footer, Privacidad |
| Dependencias revisadas: licencias permisivas, `npm audit` sin vulnerabilidades | `ARCHITECTURE.md` |
| Límites por tipo: imagen 80 MB y 100 Mpx, PDF 200 MB, CSV 100 MB, audio 200 MB, vídeo 1 GB, hash 500 MB, Base64 25 MB | `src/tools/_shared/*`, herramientas |
| Protección frente a zip bombs: extracción abortada al superar 1 GB descomprimido | `src/tools/zip-extractor/unzip.ts` |
| Regex en Worker con terminación a 1,5 s (ReDoS) | `src/tools/regex-tester/` |
| Markdown renderizado con `marked` y saneado con DOMPurify | `src/tools/_shared/markdown.ts` |
| PDF cifrados detectados y rechazados con mensaje; PDF dañados/truncados rechazados; XFA desactivado en pdf.js | `src/tools/_shared/pdf.ts`, `pdfjs.ts` |
| Aleatoriedad: `crypto.getRandomValues` con muestreo por rechazo (sin sesgo de módulo) | `src/lib/random.ts` |
| Hash, HMAC y claves con Web Crypto; nada se envía | Herramientas de Seguridad |
| Datos del emisor de facturas en `localStorage` solo con opción explícita; se borran al desmarcarla | `invoice-generator` |
| Único recurso externo: enlace opcional a OpenStreetMap en metadatos con GPS (solo se abre si el usuario hace clic) | `image-metadata-viewer`, `/privacy` |
| pdf.js y sus recursos (worker, cmaps, fuentes, wasm) servidos desde el propio origen | `public/vendor/pdfjs` (generado en build) |

## Cabeceras recomendadas para producción (pendiente de proveedor)

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'sha256-IDHbrIeuvnz2PQn+eQ5+8Vq9V1XqLuEd+fMY7JuFBzQ='; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
```

Notas:
- El hash `sha256-…` corresponde al script inline de `index.html` que aplica el tema antes del primer pintado. **Si se modifica ese script, hay que recalcular el hash** (o moverlo a un archivo externo).
- `style-src 'unsafe-inline'` es necesario para estilos inline de las librerías de UI (Radix, sonner). Revisar en la Fase 8.
- `wasm-unsafe-eval` es necesario para los decodificadores WebAssembly de pdf.js (imágenes JPX/JBIG2 dentro de PDF). No habilita `eval` de JavaScript.
- `media-src blob:` permite previsualizar audio y vídeo cargados localmente.
- Los Workers (imagen, regex, pdf.js) se sirven como archivos del propio origen; `worker-src blob:` se mantiene por compatibilidad de pdf.js y puede retirarse si las pruebas en el proveedor lo confirman.
- **Implementado (2026-12-10):** la CSP va como `<meta>` en el HTML de producción (plugin `cspMeta` en `vite.config.ts`, hash calculado en build, `connect-src` incluye `blob:` y `data:` para descargas generadas). El resto de cabeceras y `frame-ancestors 'none'` las pone `public/.htaccess`. HSTS sin `preload` de momento. Validada en Apache local con las 82 herramientas.
- **Validar la CSP en un entorno de preproducción** con las herramientas PDF, imagen y multimedia antes de activarla en modo estricto (empezar con `Content-Security-Policy-Report-Only`).
- Validar `preload` de HSTS solo cuando el dominio esté estable en HTTPS.

## Lista de revisión antes de publicar

- [ ] El flujo de archivos se mantiene local cuando así se anuncia.
- [ ] No se filtran datos en logs ni analítica.
- [ ] Las entradas están validadas.
- [ ] El contenido no confiable está sanitizado.
- [ ] Los recursos temporales se liberan.
- [ ] Se han probado archivos malformados y límites.
- [ ] Las dependencias y licencias están revisadas.
- [ ] La política de privacidad describe el comportamiento real.
- [ ] Las excepciones están visibles para el usuario.
