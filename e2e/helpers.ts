import { readFile } from 'node:fs/promises'
import { expect, type Download, type Page } from '@playwright/test'

export const FIX = (name: string) => `e2e/fixtures/${name}`

export async function downloadBytes(download: Download): Promise<Buffer> {
  const p = await download.path()
  if (!p) throw new Error('descarga sin ruta')
  return readFile(p)
}

export async function clickAndDownload(
  page: Page,
  action: () => Promise<unknown>,
): Promise<{ name: string; bytes: Buffer }> {
  const [dl] = await Promise.all([page.waitForEvent('download'), action()])
  return { name: dl.suggestedFilename(), bytes: await downloadBytes(dl) }
}

/** Decodifica la imagen en el navegador y devuelve sus dimensiones reales. */
export async function imageSize(
  page: Page,
  bytes: Buffer,
  type: string,
): Promise<{ width: number; height: number }> {
  return page.evaluate(
    async ({ b64, type }) => {
      const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
      const bmp = await createImageBitmap(new Blob([bin], { type }))
      return { width: bmp.width, height: bmp.height }
    },
    { b64: bytes.toString('base64'), type },
  )
}

export function magic(bytes: Buffer): string {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'jpg'
  if (bytes.subarray(1, 4).toString() === 'PNG') return 'png'
  if (bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP')
    return 'webp'
  if (bytes.subarray(4, 12).toString().startsWith('ftypavi')) return 'avif'
  if (bytes.subarray(0, 4).toString() === '%PDF') return 'pdf'
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) return 'zip'
  if (bytes.subarray(0, 3).toString() === 'GIF') return 'gif'
  if (bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WAVE')
    return 'wav'
  return 'unknown'
}

/** Sube archivos al lote de imágenes, ejecuta y descarga el resultado único. */
export async function runImageBatch(page: Page, files: string[], runLabel: string) {
  await page.getByTestId('file-input').first().setInputFiles(files.map(FIX))
  await page.getByRole('button', { name: runLabel }).click()
  await expect(page.getByTestId('batch-output-size').first()).toBeVisible({ timeout: 20_000 })
  return clickAndDownload(page, () =>
    page
      .getByRole('button', {
        name: files.length > 1 ? 'Descargar todo (ZIP)' : 'Descargar',
        exact: true,
      })
      .click(),
  )
}

/** Extrae el texto de un PDF con PDF.js (en Node, compilación legacy). */
export async function pdfText(bytes: Buffer): Promise<string> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useSystemFonts: false })
    .promise
  let out = ''
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i)
    const content = await page.getTextContent()
    out += content.items.map((it) => ('str' in it ? it.str : '')).join(' ') + '\n'
  }
  return out.replace(/\s+/g, ' ')
}
