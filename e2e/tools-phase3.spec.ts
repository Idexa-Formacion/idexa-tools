import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test.describe('Fase 3 · herramientas en navegador real', () => {
  test('regex: una expresión catastrófica se detiene sin bloquear la pestaña', async ({ page }) => {
    await page.goto('/tools/regex-tester')
    await page.getByLabel('Expresión regular').fill('^(a+)+$')
    await page.getByLabel('Texto de prueba').fill('a'.repeat(40) + 'b')
    await expect(page.getByRole('alert')).toContainText('se ha detenido', { timeout: 5000 })
    // La interfaz sigue respondiendo.
    await page.getByLabel('Expresión regular').fill('a+')
    await expect(page.getByTestId('match-count')).toContainText('1 coincidencias')
  })

  test('QR: descarga PNG y SVG válidos', async ({ page }) => {
    await page.goto('/tools/qr-code-generator')
    await expect(page.getByTestId('qr-preview').locator('svg')).toBeVisible()
    const [png] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'PNG' }).click(),
    ])
    const pngBytes = await readFile((await png.path()) ?? '')
    expect([...pngBytes.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47])
    const [svg] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'SVG' }).click(),
    ])
    expect((await readFile((await svg.path()) ?? '')).toString()).toContain('<svg')
  })

  test('hash de un archivo con Web Crypto', async ({ page }) => {
    await page.goto('/tools/hash-generator')
    await page.getByRole('radio', { name: 'Archivo' }).click()
    await page
      .getByTestId('file-input')
      .setInputFiles({ name: 'abc.txt', mimeType: 'text/plain', buffer: Buffer.from('abc') })
    await expect(page.getByTestId('hash-SHA-256')).toHaveText(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  test('markdown: exporta HTML saneado', async ({ page }) => {
    await page.goto('/tools/markdown-editor')
    await page.getByLabel('Contenido Markdown').fill('# Título\n\n<img src=x onerror=alert(1)>')
    await expect(page.getByTestId('markdown-preview').locator('h1')).toHaveText('Título')
    const [dl] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: '.html' }).click(),
    ])
    const html = (await readFile((await dl.path()) ?? '')).toString()
    expect(html).toContain('<h1>Título</h1>')
    expect(html).not.toContain('onerror')
  })

  test('contraseña: copiar al portapapeles', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/tools/password-generator')
    const pwd = await page.getByTestId('password').textContent()
    await page.getByRole('button', { name: 'Copiar', exact: true }).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(pwd)
  })

  for (const slug of [
    'word-counter',
    'regex-tester',
    'password-generator',
    'qr-code-generator',
    'color-picker',
    'calculator',
    'diff-checker',
    'unit-converter',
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
