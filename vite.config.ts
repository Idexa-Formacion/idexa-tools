/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createHash } from 'node:crypto'
import { cpSync, existsSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'

/**
 * Copia los recursos de PDF.js (fuentes estándar, CMaps, WASM) a public/vendor/pdfjs para servirlos
 * desde el propio dominio: sin CDN de terceros y compatible con una CSP estricta.
 */
function pdfjsAssets(): Plugin {
  const copy = () => {
    for (const dir of ['standard_fonts', 'cmaps', 'wasm']) {
      const from = fileURLToPath(new URL(`./node_modules/pdfjs-dist/${dir}`, import.meta.url))
      const to = fileURLToPath(new URL(`./public/vendor/pdfjs/${dir}`, import.meta.url))
      if (existsSync(from) && !existsSync(to)) cpSync(from, to, { recursive: true })
    }
  }
  return { name: 'idexatools-pdfjs-assets', configResolved: copy }
}

/**
 * Ruta base de publicación. `/` para el dominio propio; en GitHub Pages sin dominio propio el
 * workflow pasa `BASE_PATH=/idexa-tools/`. Siempre con barra inicial y final.
 */
function basePath(): string {
  const raw = process.env.BASE_PATH?.trim()
  if (!raw || raw === '/') return '/'
  return `/${raw.replace(/^\/+|\/+$/g, '')}/`
}

/**
 * Inserta la Content-Security-Policy como <meta> en el HTML de producción. GitHub Pages no permite
 * cabeceras HTTP propias; el hash del script inline (tema) se calcula sobre el HTML final, así que
 * cualquier cambio en ese script queda cubierto sin tocar la política a mano. No se aplica en
 * desarrollo (Vite inyecta scripts inline para HMR).
 */
function cspMeta(): Plugin {
  return {
    name: 'idexatools-csp-meta',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
          (m) =>
            `'sha256-${createHash('sha256')
              .update(m[1] ?? '')
              .digest('base64')}'`,
        )
        const policy = [
          "default-src 'self'",
          `script-src 'self' 'wasm-unsafe-eval' ${hashes.join(' ')}`.trim(),
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:",
          "media-src 'self' blob:",
          "font-src 'self'",
          "connect-src 'self' blob: data:",
          "worker-src 'self' blob:",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
          'upgrade-insecure-requests',
        ].join('; ')
        return html.replace(
          '<meta charset="UTF-8" />',
          `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`,
        )
      },
    },
  }
}

export default defineConfig({
  base: basePath(),
  plugins: [react(), tailwindcss(), pdfjsAssets(), cspMeta()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rolldownOptions: {
      output: {
        // Vendors estables en chunks propios para aprovechar la caché entre despliegues.
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 20,
            },
            { name: 'router', test: /node_modules[\\/]react-router[\\/]/, priority: 15 },
            {
              name: 'ui-vendor',
              test: /node_modules[\\/](@radix-ui|cmdk|sonner|react-remove-scroll.*|aria-hidden|use-.*|@floating-ui|tslib)[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
  },
})
