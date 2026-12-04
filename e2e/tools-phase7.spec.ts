import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { unzipSync } from 'fflate'
import { decompressFrames, parseGIF } from 'gifuct-js'
import { clickAndDownload, FIX, imageSize, magic } from './helpers'

test.describe('Fase 7 · multimedia', () => {
  test('inspector de audio: duración, canales y niveles', async ({ page }) => {
    await page.goto('/tools/audio-inspector')
    await page.getByTestId('file-input').setInputFiles(FIX('tone.wav'))
    await expect(page.getByTestId('stat-Duración')).toHaveText('0:02.00')
    await expect(page.getByTestId('stat-Canales')).toHaveText('Estéreo')
    await expect(page.getByTestId('stat-Frecuencia de muestreo')).toContainText('44.100 Hz')
    await expect(page.getByTestId('waveform')).toBeVisible()
    await page.getByTestId('file-input').setInputFiles(FIX('tone.mp3'))
    await expect(page.getByTestId('stat-Formato')).toHaveText('MP3')
  })

  test('recortar audio exporta un WAV con la duración elegida', async ({ page }) => {
    await page.goto('/tools/audio-trimmer')
    await page.getByTestId('file-input').setInputFiles(FIX('tone.wav'))
    await page.getByLabel('Inicio exacto (s)').fill('0.5')
    await page.getByLabel('Fin exacto (s)').fill('1.5')
    await expect(page.getByTestId('trim-summary')).toContainText('0:01.00)')
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Exportar WAV' }).click(),
    )
    expect(magic(out.bytes)).toBe('wav')
    const sampleRate = out.bytes.readUInt32LE(24)
    const channels = out.bytes.readUInt16LE(22)
    const dataBytes = out.bytes.readUInt32LE(40)
    expect(dataBytes / (sampleRate * channels * 2)).toBeCloseTo(1, 2)
  })

  test('metadatos de vídeo con códecs del contenedor', async ({ page }) => {
    await page.goto('/tools/video-metadata-viewer')
    await page.getByTestId('file-input').setInputFiles(FIX('clip.mp4'))
    await expect(page.getByTestId('stat-Resolución')).toHaveText('320×240')
    await expect(page.getByTestId('stat-Proporción')).toHaveText('4:3')
    await expect(page.getByTestId('video-tracks')).toContainText('H.264 / AVC')
    await expect(page.getByTestId('video-tracks')).toContainText('AAC')
  })

  test('extraer fotogramas de un vídeo', async ({ page }) => {
    await page.goto('/tools/video-frame-extractor')
    await page.getByTestId('file-input').setInputFiles(FIX('clip.mp4'))
    await page.getByLabel('Número de fotogramas (máx. 120)').fill('3')
    await page.getByRole('button', { name: 'Extraer fotogramas', exact: true }).click()
    await expect(page.getByTestId('frames').locator('li')).toHaveCount(3, { timeout: 20000 })
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Descargar todo (ZIP)' }).click(),
    )
    const files = Object.values(unzipSync(new Uint8Array(out.bytes)))
    expect(files).toHaveLength(3)
    const first = Buffer.from(files[0] ?? [])
    expect(magic(first)).toBe('jpg')
    expect(await imageSize(page, first, 'image/jpeg')).toEqual({ width: 320, height: 240 })
  })

  test('vídeo a GIF animado', async ({ page }) => {
    await page.goto('/tools/video-to-gif')
    await page.getByTestId('file-input').setInputFiles(FIX('clip.webm'))
    await page.getByLabel('Ancho (px)').fill('160')
    await page.getByRole('button', { name: 'Crear GIF' }).click()
    await expect(page.getByTestId('gif-preview')).toBeVisible({ timeout: 30000 })
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Descargar GIF' }).click(),
    )
    expect(magic(out.bytes)).toBe('gif')
    const gif = parseGIF(new Uint8Array(out.bytes).buffer)
    expect(gif.lsd).toMatchObject({ width: 160, height: 120 })
    expect(decompressFrames(gif, false).length).toBe(20)
  })

  test('extraer fotogramas de un GIF', async ({ page }) => {
    await page.goto('/tools/gif-frame-extractor')
    await page.getByTestId('file-input').setInputFiles(FIX('anim.gif'))
    await expect(page.getByTestId('gif-frames').locator('li')).toHaveCount(3)
    await expect(page.getByTestId('stat-Duración')).toHaveText('0,6 s')
    const out = await clickAndDownload(page, () =>
      page.getByRole('button', { name: 'Descargar todo (ZIP)' }).click(),
    )
    const names = Object.keys(unzipSync(new Uint8Array(out.bytes))).sort()
    expect(names).toEqual(['anim-1.png', 'anim-2.png', 'anim-3.png'])
  })

  test('formato no compatible muestra error claro', async ({ page }) => {
    await page.goto('/tools/audio-inspector')
    await page.getByTestId('file-input').setInputFiles({
      name: 'falso.mp3',
      mimeType: 'audio/mpeg',
      buffer: Buffer.from('esto no es audio'),
    })
    await expect(page.getByText(/No se pudo decodificar el audio/)).toBeVisible()
  })

  for (const slug of ['audio-trimmer', 'video-to-gif', 'gif-frame-extractor']) {
    test(`accesibilidad: ${slug}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`/tools/${slug}`)
      await page
        .getByTestId('file-input')
        .setInputFiles(
          FIX(
            slug === 'audio-trimmer'
              ? 'tone.wav'
              : slug === 'video-to-gif'
                ? 'clip.mp4'
                : 'anim.gif',
          ),
        )
      await page.waitForTimeout(1000)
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
