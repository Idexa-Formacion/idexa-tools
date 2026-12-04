/** Error al descargar un chunk (`import()` dinámico): solo se resuelve recargando la página. */
export function isChunkLoadError(error: Error): boolean {
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to resolve module|ChunkLoadError|Unable to preload CSS/i.test(
    `${error.name} ${error.message}`,
  )
}
