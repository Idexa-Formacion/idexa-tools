const BASIC: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function encodeHtml(text: string, encodeNonAscii: boolean): string {
  let out = text.replace(/[&<>"']/g, (c) => BASIC[c] ?? c)
  if (encodeNonAscii)
    out = out.replace(
      /[^\x20-\x7E\t\n\r]/gu,
      (c) => `&#x${(c.codePointAt(0) ?? 0).toString(16).toUpperCase()};`,
    )
  return out
}

/** Decodifica entidades con el parser del navegador (DOMParser no ejecuta scripts ni carga recursos). */
export function decodeHtml(text: string): string {
  const doc = new DOMParser().parseFromString(
    `<!doctype html><body><textarea>${text.replace(/<\/textarea/gi, '&lt;/textarea')}</textarea>`,
    'text/html',
  )
  return doc.querySelector('textarea')?.value ?? ''
}
