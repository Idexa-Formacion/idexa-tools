// Genera la tabla de TOOL_CATALOG.md a partir de los metadatos reales del catálogo.
// Uso: npm run catalog:table
import { createServer } from 'vite'

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})
try {
  const { tools } = await server.ssrLoadModule('/src/catalog/registry.ts')
  const { getCategory } = await server.ssrLoadModule('/src/catalog/categories.ts')
  const rows = tools.map((t) => {
    const also = t.alsoIn?.length
      ? ` (+ ${t.alsoIn.map((c) => getCategory(c).name).join(', ')})`
      : ''
    const aliases = t.aliases?.length ? ` — alias: ${t.aliases.join(', ')}` : ''
    return `| ${getCategory(t.category).name}${also} | ${t.name} | ${t.englishName} | \`${t.slug}\`${aliases} | ${t.phase} | ${t.status} |`
  })
  console.log('| Categoría | Herramienta | Nombre original | Slug | Fase | Estado |')
  console.log('|---|---|---|---|---|---|')
  console.log(rows.join('\n'))
} finally {
  await server.close()
}
