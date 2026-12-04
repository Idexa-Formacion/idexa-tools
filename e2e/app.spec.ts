import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52,
])
const PDF = Buffer.from('%PDF-1.7\n%test\n')

function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  return errors
}

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768

test.describe('rutas principales', () => {
  for (const path of [
    '/',
    '/tools',
    '/tools/file-type-detector',
    '/tools/pdf-merger',
    '/category/imagenes',
    '/favorites',
    '/recent',
    '/settings',
    '/privacy',
  ]) {
    test(`carga directa y recarga de ${path}`, async ({ page }) => {
      const errors = collectErrors(page)
      await page.goto(path)
      await expect(page.locator('h1').first()).toBeVisible()
      await page.reload()
      await expect(page.locator('h1').first()).toBeVisible()
      // Sin desbordamiento horizontal en ningún tamaño.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      expect(overflow).toBeLessThanOrEqual(1)
      expect(errors).toEqual([])
    })
  }

  test('404 para rutas desconocidas', async ({ page }) => {
    await page.goto('/esto-no-existe')
    await expect(page.getByText('No encontramos esta página')).toBeVisible()
  })
})

test('flujo Universal Drop → herramienta → historial', async ({ page }) => {
  await page.goto('/')
  const drop = page.getByTestId('universal-drop')
  await drop
    .getByTestId('file-input')
    .setInputFiles({ name: 'contrato.pdf', mimeType: 'application/pdf', buffer: PDF })
  await expect(drop.getByText('Documento PDF', { exact: false })).toBeVisible()
  await drop.getByRole('button', { name: /Abrir con Detector de tipo de archivo/ }).click()
  await expect(page).toHaveURL(/\/tools\/file-type-detector$/)
  await expect(page.getByTestId('detected-label')).toContainText('Documento PDF')

  // Descarga real del informe generado localmente.
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar JSON' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('informe-tipos-de-archivo.json')

  await page.goto('/recent')
  await expect(page.getByRole('link', { name: 'Detector de tipo de archivo' })).toBeVisible()
  await expect(page.getByText('contrato.pdf')).toHaveCount(0)
})

test('detecta una extensión engañosa', async ({ page }) => {
  await page.goto('/tools/file-type-detector')
  await page
    .getByTestId('file-input')
    .setInputFiles({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: PNG })
  await expect(page.getByTestId('detected-label')).toContainText('Imagen PNG')
  await expect(page.getByText('Extensión incoherente')).toBeVisible()
})

test('favoritos persisten tras recargar (IndexedDB)', async ({ page }) => {
  await page.goto('/category/seguridad')
  const star = page.getByRole('button', { name: 'Añadir Generador de contraseñas a favoritos' })
  await star.click()
  await expect(
    page.getByRole('button', { name: 'Quitar Generador de contraseñas de favoritos' }),
  ).toHaveAttribute('aria-pressed', 'true')
  // La escritura en IndexedDB es asíncrona: se espera a que termine antes de recargar.
  await page.waitForFunction(async () => {
    const db = await new Promise<IDBDatabase>((res, rej) => {
      const r = indexedDB.open('idexatools')
      r.onsuccess = () => res(r.result)
      r.onerror = () => rej(r.error)
    })
    const raw = await new Promise<unknown>((res) => {
      const tx = db.transaction('state').objectStore('state').get('favorites')
      tx.onsuccess = () => res(tx.result)
    })
    db.close()
    return typeof raw === 'string' && raw.includes('password-generator')
  })
  await page.reload()
  await page.goto('/favorites')
  await expect(page.getByRole('link', { name: 'Generador de contraseñas' })).toBeVisible()
})

test('buscador global con teclado', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium')
  await page.goto('/')
  await expect(page.getByTestId('universal-drop')).toBeVisible()
  await page.keyboard.press('ControlOrMeta+k')
  const input = page.getByRole('combobox')
  await expect(input).toBeFocused()
  await input.fill('.png')
  await expect(page.getByRole('option').first()).toBeVisible()
  await input.fill('detector')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/tools\/file-type-detector$/)
})

test('el tema oscuro se aplica y persiste', async ({ page }) => {
  await page.goto('/settings')
  await page.getByRole('radio', { name: 'Oscuro' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('navegación móvil y menú lateral', async ({ page }) => {
  await page.goto('/')
  if (isMobile(page)) {
    await page
      .getByRole('navigation', { name: 'Navegación móvil' })
      .getByRole('link', { name: 'Explorar' })
      .click()
    await expect(page).toHaveURL(/\/tools$/)
  }
  const menu = page.getByRole('button', { name: 'Abrir menú' })
  if (await menu.isVisible()) {
    await menu.click()
    await page
      .getByRole('dialog')
      .getByRole('link', { name: /^Datos/ })
      .click()
    await expect(page).toHaveURL(/\/category\/datos$/)
    await expect(page.getByRole('dialog')).toHaveCount(0)
  } else {
    await page
      .getByRole('navigation', { name: 'Principal' })
      .getByRole('link', { name: /^Datos/ })
      .click()
    await expect(page).toHaveURL(/\/category\/datos$/)
  }
})

test('navegación por teclado: enlace de salto y foco visible', async ({ page }) => {
  test.skip(isMobile(page), 'Solo con teclado físico')
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Saltar al contenido' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main')).toBeFocused()
})

test.describe('accesibilidad (axe, WCAG 2.2 A/AA)', () => {
  for (const [path, dark] of [
    ['/', false],
    ['/', true],
    ['/tools', false],
    ['/tools/file-type-detector', false],
    ['/tools/pdf-merger', true],
    ['/settings', false],
    ['/recent', false],
  ] as const) {
    test(`${path}${dark ? ' (oscuro)' : ''}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce' })
      await page.goto(path)
      await expect(page.locator('h1').first()).toBeVisible()
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      const summary = results.violations.map(
        (v) =>
          `${v.id}: ${v.nodes
            .map((n) => n.target.join(' '))
            .slice(0, 3)
            .join(' | ')}`,
      )
      expect(summary).toEqual([])
    })
  }
})
