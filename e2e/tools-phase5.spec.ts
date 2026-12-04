import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { unzipSync } from 'fflate'
import { readFileSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'
import { clickAndDownload, FIX, imageSize, magic } from './helpers'

const pdfPages = async (bytes: Buffer) => (await PDFDocument.load(bytes)).getPageCount()

test.describe('Fase 5 · PDF', () => {
  test('unir dos PDF con rango de páginas', async ({ page }) => {
    await page.goto('/tools/pdf-merger')
    await page
      .getByTestId('file-input')
      .setInputFiles([FIX('five-pages.pdf'), FIX('two-pages-letter.pdf')])
    await expect(page.getByTestId('merge-item')).toHaveCount(2)
    await page.getByLabel('Páginas de five-pages.pdf').fill('1-2')
    await page.getByRole('button', { name: 'Bajar five-pages.pdf' }).click()
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Unir PDF' }).click(),
    )
    const doc = await PDFDocument.load(out.bytes)
    expect(doc.getPageCount()).toBe(4)
    expect(doc.getPage(0).getSize().width).toBe(612) // la carta va primero tras reordenar
    await expect(page.getByText('PDF unido: 4 páginas', { exact: false })).toBeVisible()
  })

  test('PDF cifrado y dañado muestran un error claro', async ({ page }) => {
    await page.goto('/tools/pdf-merger')
    await page.getByTestId('file-input').setInputFiles(FIX('encrypted.pdf'))
    await expect(page.getByText(/protegido con contraseña/)).toBeVisible()
    await page.getByTestId('file-input').setInputFiles(FIX('damaged.pdf'))
    await expect(page.getByText(/dañado/)).toBeVisible()
  })

  test('dividir en una página por archivo', async ({ page }) => {
    await page.goto('/tools/pdf-splitter')
    await page.getByTestId('file-input').setInputFiles(FIX('five-pages.pdf'))
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Dividir PDF' }).click(),
    )
    expect(magic(out.bytes)).toBe('zip')
    const files = unzipSync(new Uint8Array(out.bytes))
    expect(Object.keys(files)).toHaveLength(5)
    for (const f of Object.values(files)) expect(await pdfPages(Buffer.from(f))).toBe(1)
  })

  test('dividir por rangos', async ({ page }) => {
    await page.goto('/tools/pdf-splitter')
    await page.getByTestId('file-input').setInputFiles(FIX('five-pages.pdf'))
    await page.getByRole('radio', { name: 'Rangos personalizados' }).click()
    await page.getByLabel('Rangos (separados por punto y coma)').fill('1-3; 4-5')
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Dividir PDF' }).click(),
    )
    const files = unzipSync(new Uint8Array(out.bytes))
    expect(Object.keys(files).sort()).toEqual(['five-pages-p1-3.pdf', 'five-pages-p4-5.pdf'])
  })

  test('extraer páginas seleccionando miniaturas', async ({ page }) => {
    await page.goto('/tools/pdf-page-extractor')
    await page.getByTestId('file-input').setInputFiles(FIX('five-pages.pdf'))
    await expect(page.getByTestId('pdf-page')).toHaveCount(5)
    await page.getByRole('button', { name: 'Página 2' }).click()
    await page.getByRole('button', { name: 'Página 4' }).click()
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: /Extraer 2 páginas/ }).click(),
    )
    expect(await pdfPages(out.bytes)).toBe(2)
  })

  test('girar páginas', async ({ page }) => {
    await page.goto('/tools/pdf-page-rotator')
    await page.getByTestId('file-input').setInputFiles(FIX('two-pages-letter.pdf'))
    await page.getByRole('button', { name: 'Girar página 1' }).click()
    await page.getByRole('button', { name: 'Girar todas a la derecha' }).click()
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Guardar PDF' }).click(),
    )
    const doc = await PDFDocument.load(out.bytes)
    expect(doc.getPage(0).getRotation().angle).toBe(180)
    expect(doc.getPage(1).getRotation().angle).toBe(90)
  })

  test('reordenar y eliminar páginas', async ({ page }) => {
    await page.goto('/tools/pdf-page-reorder')
    await page.getByTestId('file-input').setInputFiles(FIX('five-pages.pdf'))
    await expect(page.getByTestId('pdf-page')).toHaveCount(5)
    await page.getByRole('button', { name: 'Invertir orden' }).click()
    await page.getByRole('button', { name: 'Eliminar página 3' }).click()
    await expect(page.getByTestId('pdf-page').first()).toHaveAttribute('data-page', '5')
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Guardar PDF' }).click(),
    )
    expect(await pdfPages(out.bytes)).toBe(4)
  })

  test('PDF a imágenes PNG', async ({ page }) => {
    await page.goto('/tools/pdf-to-images')
    await page.getByTestId('file-input').setInputFiles(FIX('two-pages-letter.pdf'))
    await page.getByLabel('Páginas (vacío = todas)').fill('2')
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Convertir a imágenes' }).click(),
    )
    expect(magic(out.bytes)).toBe('png')
    // carta 612×792 pt a 150 ppp = 1275×1650 px
    expect(await imageSize(page, out.bytes, 'image/png')).toEqual({ width: 1275, height: 1650 })
  })

  test('visor muestra todas las páginas y navega', async ({ page }) => {
    await page.goto('/tools/pdf-viewer')
    await page.getByTestId('file-input').setInputFiles(FIX('five-pages.pdf'))
    await expect(page.getByTestId('viewer-page')).toHaveCount(5)
    await expect(page.getByTestId('viewer-position')).toHaveText('1 / 5')
    const zoomText = page.getByText(/^\d+ %$/)
    const before = Number((await zoomText.textContent())?.replace(/\D/g, ''))
    await page.getByRole('button', { name: 'Acercar' }).click()
    await expect(zoomText).toHaveText(`${before + 20} %`)
  })

  test('compresor: modo sin pérdida y modo fuerte', async ({ page }) => {
    await page.goto('/tools/pdf-compressor')
    await page.getByTestId('file-input').setInputFiles(FIX('images.pdf'))
    await page.getByRole('radio', { name: 'Compresión fuerte' }).click()
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Comprimir PDF' }).click(),
    )
    expect(out.bytes.length).toBeLessThan(readFileSync(FIX('images.pdf')).length)
    expect(await pdfPages(out.bytes)).toBe(3)
    // modo sin pérdida en un PDF ya pequeño: informa y no descarga
    await page.getByTestId('file-input').setInputFiles(FIX('two-pages-letter.pdf'))
    await page.getByRole('radio', { name: 'Sin pérdida' }).click()
    await page.getByRole('button', { name: 'Comprimir PDF' }).click()
    await expect(page.getByRole('status')).toContainText(/ya estaba optimizado|−/)
  })

  test('imágenes a PDF', async ({ page }) => {
    await page.goto('/tools/images-to-pdf')
    await page
      .getByTestId('file-input')
      .setInputFiles([FIX('large.jpg'), FIX('logo-meta.png'), FIX('image-exif.webp')])
    await expect(page.getByTestId('img2pdf-item')).toHaveCount(3)
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Crear PDF' }).click(),
    )
    const doc = await PDFDocument.load(out.bytes)
    expect(doc.getPageCount()).toBe(3)
    // la primera (horizontal) usa A4 apaisado
    expect(Math.round(doc.getPage(0).getSize().width)).toBe(842)
  })

  for (const slug of ['pdf-merger', 'pdf-page-reorder', 'pdf-viewer']) {
    test(`accesibilidad: ${slug}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`/tools/${slug}`)
      await page.getByTestId('file-input').setInputFiles(FIX('five-pages.pdf'))
      await page.waitForTimeout(800)
      const r = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(
        r.violations.map(
          (v) =>
            `${v.id}: ${v.nodes
              .map((n) => n.target.join(' '))
              .slice(0, 3)
              .join(' | ')}`,
        ),
      ).toEqual([])
    })
  }
})
