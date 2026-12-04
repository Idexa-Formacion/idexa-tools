/** Descarga un Blob generado localmente y revoca el Object URL a continuación. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export function downloadText(
  text: string,
  filename: string,
  type = 'text/plain;charset=utf-8',
): void {
  downloadBlob(new Blob([text], { type }), filename)
}

/** Nombre de archivo de salida: «foto.png» + «-comprimida», «webp» → «foto-comprimida.webp». */
export function outputName(original: string, suffix: string, extension?: string): string {
  const dot = original.lastIndexOf('.')
  const base = dot > 0 ? original.slice(0, dot) : original || 'archivo'
  const ext = extension ?? (dot > 0 ? original.slice(dot + 1) : '')
  return `${base}${suffix}${ext ? `.${ext}` : ''}`
}
