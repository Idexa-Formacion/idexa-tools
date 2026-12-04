import DOMPurify from 'dompurify'
import { marked } from 'marked'

/** Markdown → HTML saneado (sin scripts, manejadores de eventos ni URLs javascript:). */
export function renderMarkdown(source: string): string {
  const html = marked.parse(source, { async: false, gfm: true, breaks: false })
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe'],
  })
}

export function standaloneHtml(body: string, title = 'Documento'): string {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title.replace(/[<>&"]/g, '')}</title>
<style>body{font-family:system-ui,sans-serif;line-height:1.6;max-width:760px;margin:2rem auto;padding:0 1rem;color:#1d1a22}pre,code{background:#f5f3f7;border-radius:4px}pre{padding:1rem;overflow:auto}code{padding:.1em .3em}table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:.4em .6em}blockquote{border-left:3px solid #9850a8;margin:0;padding-left:1rem;color:#5f5a68}img{max-width:100%}</style>
</head>
<body>
${body}
</body>
</html>
`
}
