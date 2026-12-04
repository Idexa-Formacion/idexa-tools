import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { clickAndDownload, FIX, pdfText } from './helpers'

test.describe('Fase 6 · datos y empresa', () => {
  test('visor CSV: Windows-1252, separador ; y ordenación numérica', async ({ page }) => {
    await page.goto('/tools/csv-viewer')
    await page.getByTestId('file-input').setInputFiles(FIX('alumnos-excel.csv'))
    await expect(page.getByTestId('csv-summary')).toContainText('Windows-1252')
    await expect(page.getByTestId('csv-summary')).toContainText('separador «;»')
    const table = page.getByTestId('data-table')
    await expect(table).toContainText('Núñez, Ana')
    await table.getByRole('button', { name: 'Nota' }).click()
    await expect(table.locator('tbody tr').first()).toContainText('6,75')
    await table.getByRole('button', { name: 'Nota' }).click()
    await expect(table.locator('tbody tr').first()).toContainText('9')
    await page.getByLabel('Filtrar filas').fill('córdoba')
    await expect(table.locator('tbody tr')).toHaveCount(1)
  })

  test('analizador CSV calcula estadísticas por columna', async ({ page }) => {
    await page.goto('/tools/csv-analyzer')
    await page.getByTestId('file-input').setInputFiles(FIX('alumnos-excel.csv'))
    const horas = page.getByTestId('col-Horas')
    await expect(horas).toContainText('Máximo')
    await expect(horas).toContainText('100')
    await expect(horas).toContainText('260')
  })

  test('limpiador CSV elimina duplicados y espacios', async ({ page }) => {
    await page.goto('/tools/csv-cleaner')
    await page.getByTestId('file-input').setInputFiles(FIX('alumnos-excel.csv'))
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Descargar CSV limpio' }).click(),
    )
    const text = out.bytes.toString('utf8')
    expect(text.charCodeAt(0)).toBe(0xfeff)
    expect(text).toContain('Begoña;')
    expect(text.match(/Peña Luis/g)).toHaveLength(1)
    expect(text.split('\r\n')).toHaveLength(5)
  })

  test('CSV a JSON con tipos', async ({ page }) => {
    await page.goto('/tools/csv-to-json')
    await page.getByTestId('file-input').setInputFiles(FIX('alumnos-excel.csv'))
    const json = JSON.parse(await page.getByTestId('tool-output').inputValue())
    expect(json[0]).toEqual({
      Alumno: 'Núñez, Ana',
      Curso: 'Excel avanzado',
      Horas: 60,
      Nota: 8.5,
      Ciudad: 'Sevilla',
    })
  })

  test('JSON a CSV aplana objetos anidados', async ({ page }) => {
    await page.goto('/tools/json-to-csv')
    await page.getByTestId('text-file-input').setInputFiles(FIX('datos.json'))
    await expect(page.getByTestId('tool-output')).toHaveValue(/nombre;notas;ciudad\.nombre/)
    await expect(page.getByTestId('tool-output')).toHaveValue(/Ana;8, 9;Sevilla/)
  })

  test('formateador, validador y visor JSON', async ({ page }) => {
    await page.goto('/tools/json-formatter')
    await page.getByLabel('JSON', { exact: true }).fill('{"b":1,"a":[1,2]}')
    await page.getByRole('radio', { name: 'Minificado' }).click()
    await page.getByLabel('Ordenar claves alfabéticamente').check()
    await expect(page.getByTestId('tool-output')).toHaveValue('{"a":[1,2],"b":1}')
    await page.goto('/tools/json-validator')
    await page.getByLabel('JSON a validar').fill('{\n  "a": 1,\n  "b": 2,\n}')
    await expect(page.getByTestId('json-error')).toContainText('línea 4, columna 1')
    await page.getByLabel('JSON a validar').fill('{"a": [1, 2]}')
    await expect(page.getByTestId('json-valid')).toBeVisible()
    await page.goto('/tools/json-viewer')
    await page.getByTestId('text-file-input').setInputFiles(FIX('datos.json'))
    await page.getByLabel('Buscar en el JSON').fill('málaga')
    await expect(page.getByTestId('json-tree')).toContainText('"Málaga"')
  })

  test('factura PDF con IVA, IRPF y totales correctos', async ({ page }) => {
    await page.goto('/tools/invoice-generator')
    await page.getByLabel('Nombre o razón social').first().fill('IDEXA Formación, S.L.')
    await page.getByLabel('NIF / CIF').first().fill('B12345678')
    await page.getByLabel('Nombre o razón social').nth(1).fill('Cliente Ejemplo, S.A.')
    await page.getByRole('button', { name: 'Añadir línea' }).click()
    const line = page.getByTestId('invoice-line').nth(1)
    await line.getByLabel('Descripción').fill('Manual del curso')
    await line.getByLabel('Cantidad').fill('3')
    await line.getByLabel('Precio (€)').fill('19,99')
    await line.getByLabel('IVA').selectOption('4')
    await page.getByLabel('Retención IRPF (%)').fill('15')
    await expect(page.getByTestId('invoice-total')).toHaveText(/689,37/)
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Descargar PDF' }).click(),
    )
    const text = await pdfText(out.bytes)
    expect(text).toContain('FACTURA')
    expect(text).toContain('IDEXA Formación, S.L.')
    expect(text).toContain('Manual del curso')
    expect(text).toMatch(/689,37/)
    expect(text).toContain('Retención IRPF 15 %')
    expect(text).toContain('-99,00')
    expect(text).not.toContain('?')
  })

  test('recibo con importe en letras', async ({ page }) => {
    await page.goto('/tools/receipt-generator')
    await page.getByTestId('receipt-amount').fill('1.250,50')
    await page.getByLabel('Concepto').fill('Matrícula del curso')
    await page.getByLabel('Nombre', { exact: true }).fill('IDEXA Formación')
    await page.getByLabel('Nombre del pagador').fill('Ana Núñez')
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Descargar recibo PDF' }).click(),
    )
    const text = await pdfText(out.bytes)
    expect(text).toContain('MIL DOSCIENTOS CINCUENTA EUROS CON CINCUENTA CÉNTIMOS')
    expect(text).toContain('Ana Núñez')
  })

  test('informe de gastos: importar CSV y exportar', async ({ page }) => {
    await page.goto('/tools/expense-report-generator')
    await page
      .getByTestId('text-file-input')
      .setInputFiles({
        name: 'g.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(
          'Fecha;Concepto;Categoría;Importe\n2026-11-03;Tren;Desplazamiento;48,60\n2026-11-03;Comida;Manutención;12,40\n',
        ),
      })
    await expect(page.getByTestId('expense-row')).toHaveCount(2)
    await expect(page.getByTestId('expense-total')).toHaveText(/61,00/)
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Descargar PDF' }).click(),
    )
    expect(await pdfText(out.bytes)).toContain('INFORME DE GASTOS')
  })

  test('calculadoras de margen y equilibrio', async ({ page }) => {
    await page.goto('/tools/profit-margin-calculator')
    await page.getByRole('radio', { name: 'Precio para un margen' }).click()
    await page.getByLabel('Margen deseado (%)').fill('50')
    await expect(page.getByTestId('stat-Precio de venta')).toHaveText(/80,00/)
    await page.goto('/tools/break-even-calculator')
    await expect(page.getByTestId('stat-Unidades para cubrir costes')).toHaveText('50')
    await page.getByLabel('Coste variable por unidad (€)').fill('200')
    await expect(page.getByRole('alert')).toContainText('mayor que el coste variable')
  })

  for (const slug of [
    'csv-viewer',
    'invoice-generator',
    'json-viewer',
    'expense-report-generator',
  ]) {
    test(`accesibilidad: ${slug}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`/tools/${slug}`)
      if (slug === 'csv-viewer')
        await page.getByTestId('file-input').setInputFiles(FIX('alumnos-excel.csv'))
      if (slug === 'json-viewer')
        await page.getByTestId('text-file-input').setInputFiles(FIX('datos.json'))
      await page.waitForTimeout(400)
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
