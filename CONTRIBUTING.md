# Contribuir a Idexatools

## Principios

- Mantener el producto modular.
- Priorizar procesamiento local y privacidad.
- No publicar funcionalidades simuladas.
- Mantener accesibilidad y diseño coherente.
- Documentar decisiones y limitaciones.

## Flujo de trabajo

1. Leer `instruction.md` y la documentación relevante.
2. Revisar issues y estado del roadmap.
3. Crear una rama para el cambio.
4. Implementar una unidad funcional pequeña.
5. Añadir o actualizar pruebas.
6. Ejecutar lint, tests y build.
7. Actualizar catálogo y changelog.
8. Abrir una revisión con descripción y evidencia.

## Añadir una herramienta

Pasos (sin tocar el núcleo):

1. **Metadatos**: si no existe, añade la entrada en `src/catalog/tools/<categoría>.ts` (nace `PLANNED`).
2. **Lógica pura**: `src/tools/<id>/<algo>.ts`, sin dependencias de React, con sus tests (`*.test.ts`) de entrada/salida reales.
3. **Interfaz**: `src/tools/<id>/<Nombre>.tsx` con `export default` de un componente que recibe `ToolComponentProps` (`tool`, `initialFiles`, `onRun`). Reutiliza `FileUploader`, `ProcessingStatus` y `DownloadButton`. Llama a `onRun()` solo cuando la operación se ejecuta de verdad.
4. **Registro**: añade `'<id>': () => import('@/tools/<id>/<Nombre>')` en `src/catalog/implementations.ts`.
5. **Estado**: cambia `status` a `IMPLEMENTED` y, cuando haya pruebas que verifiquen el resultado, a `TESTED`. `registry.test.ts` falla si estado e implementación no concuerdan.
6. **Dependencias pesadas**: impórtalas dentro del módulo de la herramienta (o con `import()` dinámico), nunca desde `src/catalog`, `src/components` o `src/pages`.
7. **Documentación**: `npm run catalog:table` → `TOOL_CATALOG.md`; actualiza `CHANGELOG.md`.
8. **Validación**: `npm run check` y `npm run test:e2e`.

Cada herramienta nueva debe:
- Tener ID y slug únicos.
- Declarar categoría, entradas y salidas.
- Definir restricciones y compatibilidad.
- Separar UI de procesamiento.
- Cargar dependencias pesadas bajo demanda.
- Gestionar errores y estados de progreso.
- Liberar recursos.
- Incluir pruebas con casos válidos e inválidos.
- Explicar el tratamiento de datos.
- Mantener un estado honesto en `TOOL_CATALOG.md`.

## Calidad

No aceptar:
- Botones sin comportamiento.
- Datos ficticios presentados como reales.
- Procesamiento remoto no declarado.
- Dependencias sin revisar.
- Herramientas sin pruebas de resultado.
- Errores de accesibilidad conocidos sin documentar.

## Commits

Usar mensajes claros y preferiblemente convencionales, por ejemplo:
- `feat: add JSON formatter`
- `fix: release image object URLs`
- `test: cover CSV parser edge cases`
- `docs: update tool catalog`
