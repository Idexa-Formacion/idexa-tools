// Pasos posteriores a `vite build`, a partir del catálogo real:
//  1. dist/sitemap.xml (solo herramientas disponibles y páginas públicas).
//  2. Una página de entrada por ruta (p. ej. dist/tools/compresor.html) con su canonical propio.
//     GitHub Pages no admite reescrituras: sin estos archivos, abrir un enlace directo daría 404.
//     Pages sirve /tools/x desde tools/x.html sin redirección.
//  3. dist/404.html: rutas desconocidas cargan la app, que muestra su propia página «no encontrada».
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createServer } from 'vite'

const SITE = 'https://tools.idexaformacion.com'
const DIST = 'dist'

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})
try {
  const { tools, isRunnable } = await server.ssrLoadModule('/src/catalog/registry.ts')
  const { categories } = await server.ssrLoadModule('/src/catalog/categories.ts')
  const runnable = tools.filter(isRunnable)
  const today = new Date().toISOString().slice(0, 10)
  const urls = [
    { loc: '/', priority: '1.0' },
    { loc: '/tools', priority: '0.9', title: 'Todas las herramientas' },
    { loc: '/privacy', priority: '0.3', title: 'Privacidad' },
    ...categories.map((c) => ({ loc: `/category/${c.slug}`, priority: '0.7', title: c.name })),
    ...runnable.map((t) => ({
      loc: `/tools/${t.slug}`,
      priority: '0.8',
      title: t.name,
      description: t.description,
    })),
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`
  writeFileSync(join(DIST, 'sitemap.xml'), xml)

  const shell = readFileSync(join(DIST, 'index.html'), 'utf8')
  const esc = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
  let pages = 0
  for (const u of urls) {
    if (u.loc === '/') continue
    let html = shell
      .replaceAll(`href="${SITE}/"`, `href="${SITE}${u.loc}"`)
      .replaceAll(`content="${SITE}/"`, `content="${SITE}${u.loc}"`)
    if (u.title) {
      const title = esc(`${u.title} · Idexatools`)
      html = html
        .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
        .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${title}$2`)
    }
    if (u.description) {
      const d = esc(u.description)
      html = html
        .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${d}$2`)
        .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${d}$2`)
    }
    const file = join(DIST, `${u.loc.slice(1)}.html`)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, html)
    pages++
  }
  // 404: sin canonical (no es una página indexable).
  writeFileSync(
    join(DIST, '404.html'),
    shell
      .replace(/\s*<link rel="canonical"[^>]*>/, '')
      .replace('<head>', '<head>\n    <meta name="robots" content="noindex" />'),
  )
  console.log(`sitemap.xml: ${urls.length} URL · ${pages} páginas de entrada + 404.html`)
} finally {
  await server.close()
}
