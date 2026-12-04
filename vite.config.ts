/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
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

export default defineConfig({
  plugins: [react(), tailwindcss(), pdfjsAssets()],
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
