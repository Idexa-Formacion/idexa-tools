// Comprueba que todas las dependencias de package.json están instaladas en node_modules.
// Evita arrancar la app con un node_modules desactualizado (las herramientas fallarían al cargar).
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const wanted = { ...pkg.dependencies, ...pkg.devDependencies }
const missing = Object.keys(wanted).filter(
  (name) => !existsSync(join(root, 'node_modules', name, 'package.json')),
)

if (missing.length > 0) {
  console.error(
    `\n✖ Faltan ${missing.length} dependencia(s) en node_modules: ${missing.join(', ')}\n` +
      '  El proyecto se ha actualizado. Ejecuta:  npm install\n',
  )
  process.exit(1)
}
