const EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

export function canReadClipboardImages(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.clipboard?.read === 'function'
}

/** Lee imágenes del portapapeles con la Async Clipboard API (requiere permiso del navegador). */
export async function readClipboardImages(): Promise<File[]> {
  const items = await navigator.clipboard.read()
  const files: File[] = []
  for (const item of items) {
    const type = item.types.find((t) => t.startsWith('image/'))
    if (!type) continue
    const blob = await item.getType(type)
    files.push(new File([blob], `imagen-pegada.${EXT[type] ?? 'png'}`, { type }))
  }
  return files
}

/** Extrae archivos de un evento paste (Ctrl/Cmd+V). */
export function filesFromPasteEvent(event: ClipboardEvent): File[] {
  return Array.from(event.clipboardData?.files ?? [])
}
