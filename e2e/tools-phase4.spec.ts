import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { unzipSync } from 'fflate'
import { readFileSync } from 'node:fs'
import { clickAndDownload, FIX, imageSize, magic, runImageBatch } from './helpers'

test.describe('Fase 4 · imágenes y archivos', () => {
  test('compresor JPG reduce el peso y conserva dimensiones', async ({ page }) => {
    await page.goto('/tools/image-compressor')
    const out = await runImageBatch(page, ['large.jpg'], 'Comprimir')
    expect(magic(out.bytes)).toBe('jpg')
    expect(out.bytes.length).toBeLessThan(readFileSync(FIX('large.jpg')).length * 0.7)
    expect(await imageSize(page, out.bytes, 'image/jpeg')).toEqual({ width: 1600, height: 1200 })
    expect(out.name).toBe('large-comprimida.jpg')
  })

  test('compresor PNG genera PNG con paleta decodificable', async ({ page }) => {
    await page.goto('/tools/image-compressor')
    const out = await runImageBatch(page, ['logo-meta.png'], 'Comprimir')
    expect(magic(out.bytes)).toBe('png')
    expect(out.bytes[25]).toBe(3)
    expect(await imageSize(page, out.bytes, 'image/png')).toEqual({ width: 400, height: 300 })
  })

  test('conversor a WEBP respeta la orientación EXIF', async ({ page }) => {
    await page.goto('/tools/image-converter')
    await page.getByRole('radio', { name: 'WEBP' }).click()
    const out = await runImageBatch(page, ['photo-exif.jpg'], 'Convertir')
    expect(magic(out.bytes)).toBe('webp')
    // 640×480 con orientación 6 se muestra como 480×640
    expect(await imageSize(page, out.bytes, 'image/webp')).toEqual({ width: 480, height: 640 })
  })

  test('conversor procesa varias imágenes y descarga un ZIP', async ({ page }) => {
    await page.goto('/tools/image-converter')
    await page.getByRole('radio', { name: 'JPG' }).click()
    const out = await runImageBatch(
      page,
      ['logo-meta.png', 'image-exif.webp', 'anim.gif'],
      'Convertir',
    )
    expect(magic(out.bytes)).toBe('zip')
    const files = unzipSync(new Uint8Array(out.bytes))
    expect(Object.keys(files).sort()).toEqual(['anim.jpg', 'image-exif.jpg', 'logo-meta.jpg'])
    for (const f of Object.values(files)) expect(magic(Buffer.from(f))).toBe('jpg')
  })

  test('redimensionar por ancho mantiene la proporción', async ({ page }) => {
    await page.goto('/tools/image-resizer')
    await page.getByLabel('Ancho (px)').fill('800')
    const out = await runImageBatch(page, ['large.jpg'], 'Redimensionar')
    expect(await imageSize(page, out.bytes, 'image/jpeg')).toEqual({ width: 800, height: 600 })
    expect(out.name).toBe('large-800x600.jpg')
  })

  test('rotar 90° intercambia dimensiones', async ({ page }) => {
    await page.goto('/tools/image-rotator')
    const out = await runImageBatch(page, ['large.jpg'], 'Aplicar')
    expect(await imageSize(page, out.bytes, 'image/jpeg')).toEqual({ width: 1200, height: 1600 })
  })

  test('recortar con proporción 1:1', async ({ page }) => {
    await page.goto('/tools/image-cropper')
    await page.getByTestId('file-input').setInputFiles(FIX('large.jpg'))
    await page.getByRole('radio', { name: '1:1' }).click()
    await expect(page.getByTestId('crop-size')).toContainText('1200×1200')
    // mover con el teclado
    await page.getByTestId('crop-box').focus()
    await page.keyboard.press('Shift+ArrowLeft')
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: /Recortar y descargar/ }).click(),
    )
    expect(await imageSize(page, out.bytes, 'image/jpeg')).toEqual({ width: 1200, height: 1200 })
  })

  test('optimizador elige el formato más ligero', async ({ page }) => {
    await page.goto('/tools/image-optimizer')
    const out = await runImageBatch(page, ['large.jpg'], 'Optimizar')
    expect(['jpg', 'webp', 'png']).toContain(magic(out.bytes))
    expect(out.bytes.length).toBeLessThan(readFileSync(FIX('large.jpg')).length)
    await expect(page.getByText(/Elegido/)).toBeVisible()
  })

  test('eliminar EXIF quita GPS y cámara sin recomprimir', async ({ page }) => {
    await page.goto('/tools/exif-remover')
    const out = await runImageBatch(page, ['photo-exif.jpg'], 'Eliminar metadatos')
    expect(magic(out.bytes)).toBe('jpg')
    expect(out.bytes.toString('latin1')).not.toContain('IDEXA Cam')
    expect(out.bytes.toString('latin1')).not.toContain('secret comment')
    await expect(page.getByText(/Eliminado: EXIF/)).toBeVisible()
    // sigue mostrándose con la orientación correcta
    expect(await imageSize(page, out.bytes, 'image/jpeg')).toEqual({ width: 480, height: 640 })
  })

  test('visor de metadatos muestra GPS y enlaza con el eliminador', async ({ page }) => {
    await page.goto('/tools/image-metadata-viewer')
    await page.getByTestId('file-input').setInputFiles(FIX('photo-exif.jpg'))
    await expect(page.getByTestId('privacy-flags')).toContainText('Ubicación GPS')
    await expect(page.getByTestId('gps')).toContainText('37.386')
    await page.getByRole('button', { name: 'Eliminar metadatos' }).click()
    await expect(page).toHaveURL(/exif-remover/)
    await expect(page.getByTestId('batch-item')).toHaveCount(1)
  })

  test('Instagram: publicación cuadrada 1080×1080', async ({ page }) => {
    await page.goto('/tools/instagram-image-resizer')
    const out = await runImageBatch(page, ['large.jpg'], 'Adaptar')
    expect(await imageSize(page, out.bytes, 'image/jpeg')).toEqual({ width: 1080, height: 1080 })
  })

  test('LinkedIn: portada 1584×396 encajada', async ({ page }) => {
    await page.goto('/tools/linkedin-image-resizer')
    await page.getByLabel('Formato de destino').selectOption('cover')
    await page.getByRole('radio', { name: 'Encajar completa' }).click()
    const out = await runImageBatch(page, ['photo-exif.jpg'], 'Adaptar')
    expect(await imageSize(page, out.bytes, 'image/jpeg')).toEqual({ width: 1584, height: 396 })
  })

  test('creador de imágenes sociales y miniaturas exportan al tamaño exacto', async ({ page }) => {
    await page.goto('/tools/social-image-maker')
    await page.getByLabel('Título', { exact: true }).fill('Hola desde Idexatools')
    const png = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'PNG' }).click(),
    )
    expect(await imageSize(page, png.bytes, 'image/png')).toEqual({ width: 1080, height: 1080 })
    await page.goto('/tools/youtube-thumbnail-generator')
    await page.getByRole('radio', { name: 'Foto' }).click()
    await page.getByTestId('composer-image-input').setInputFiles(FIX('large.jpg'))
    const jpg = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'JPG' }).click(),
    )
    expect(magic(jpg.bytes)).toBe('jpg')
    expect(await imageSize(page, jpg.bytes, 'image/jpeg')).toEqual({ width: 1280, height: 720 })
  })

  test('crear ZIP con varios archivos', async ({ page }) => {
    await page.goto('/tools/zip-creator')
    await page.getByTestId('file-input').setInputFiles([FIX('logo-meta.png'), FIX('anim.gif')])
    await expect(page.getByTestId('zip-entry')).toHaveCount(2)
    await page.getByLabel('Nombre del ZIP').fill('mi paquete')
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Crear ZIP' }).click(),
    )
    expect(out.name).toBe('mi paquete.zip')
    const files = unzipSync(new Uint8Array(out.bytes))
    expect(Object.keys(files).sort()).toEqual(['anim.gif', 'logo-meta.png'])
    expect(
      Buffer.from(files['logo-meta.png'] ?? []).equals(readFileSync(FIX('logo-meta.png'))),
    ).toBe(true)
  })

  test('extraer ZIP lista y descarga archivos', async ({ page }) => {
    await page.goto('/tools/zip-extractor')
    await page.getByTestId('file-input').setInputFiles(FIX('sample.zip'))
    await expect(page.getByTestId('unzip-entry')).toHaveCount(3)
    await page.getByLabel('Buscar en el ZIP').fill('leeme')
    await expect(page.getByTestId('unzip-entry')).toHaveCount(1)
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Descargar docs/leeme.txt' }).click(),
    )
    expect(out.bytes.toString()).toBe('Hola desde el ZIP\n')
  })

  test('inspector hexadecimal y metadatos de archivo', async ({ page }) => {
    await page.goto('/tools/file-inspector')
    await page.getByTestId('file-input').setInputFiles(FIX('logo-meta.png'))
    await expect(page.getByTestId('hex-table')).toContainText('89 50 4E 47 0D 0A 1A 0A')
    await page.goto('/tools/file-metadata-viewer')
    await page.getByTestId('file-input').setInputFiles(FIX('photo-exif.jpg'))
    await expect(page.getByTestId('file-meta')).toContainText('480×640 px')
    await expect(page.getByTestId('file-meta')).toContainText('Imagen JPEG')
  })

  test('Universal Drop → compresor de imágenes', async ({ page }) => {
    await page.goto('/')
    await page
      .getByTestId('universal-drop')
      .getByTestId('file-input')
      .setInputFiles(FIX('large.jpg'))
    await page.getByRole('button', { name: /Abrir con Compresor de imágenes/ }).click()
    await expect(page).toHaveURL(/image-compressor/)
    await expect(page.getByTestId('batch-item')).toHaveCount(1)
  })

  for (const slug of [
    'image-compressor',
    'image-cropper',
    'social-image-maker',
    'zip-extractor',
    'file-inspector',
  ]) {
    test(`accesibilidad: ${slug}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`/tools/${slug}`)
      await expect(page.locator('h1')).toBeVisible()
      await page.waitForTimeout(300)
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
