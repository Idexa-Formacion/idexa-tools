// Genera dist/sitemap.xml a partir del catálogo real (solo herramientas disponibles y páginas públicas).
// Se ejecuta automáticamente tras `vite build`.
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const SITE = 'https://tools.idexaformacion.com'
const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})
try {
  const { tools, isRunnable } = await server.ssrLoadModule('/src/catalog/registry.ts')
  const { categories } = await server.ssrLoadModule('/src/catalog/categories.ts')
  const today = new Date().toISOString().slice(0, 10)
  const urls = [
    { loc: '/', priority: '1.0' },
    { loc: '/tools', priority: '0.9' },
    { loc: '/privacy', priority: '0.3' },
    ...categories.map((c) => ({ loc: `/category/${c.slug}`, priority: '0.7' })),
    ...tools.filter(isRunnable).map((t) => ({ loc: `/tools/${t.slug}`, priority: '0.8' })),
  ]
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`
  writeFileSync('dist/sitemap.xml', xml)
  console.log(`sitemap.xml: ${urls.length} URL`)
} finally {
  await server.close()
}
