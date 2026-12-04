import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { getToolBySlug } from '@/catalog/registry'
import { makeFile, SIGNATURES } from '@/test/fixtures'
import { buildReport, analyzeFile, toHex } from './analyze'
import FileTypeDetector from './FileTypeDetector'

const found = getToolBySlug('file-type-detector')
if (!found) throw new Error('Falta file-type-detector en el catálogo')
const tool = found

describe('analyze', () => {
  it('genera hex y un informe JSON verificable', async () => {
    const report = await analyzeFile(makeFile([...SIGNATURES.png], 'captura.jpg', 'image/jpeg'))
    expect(report.format).toBe('png')
    expect(report.headHex.startsWith('89 50 4E 47 0D 0A 1A 0A')).toBe(true)
    const json = JSON.parse(buildReport([report]))
    expect(json.files[0]).toMatchObject({
      name: 'captura.jpg',
      detectedFormat: 'png',
      detectedMime: 'image/png',
      declaredMime: 'image/jpeg',
      extensionMismatch: true,
      method: 'signature',
    })
  })

  it('convierte bytes a hex', () => {
    expect(toHex(new Uint8Array([0, 15, 255]))).toBe('00 0F FF')
  })
})

describe('FileTypeDetector', () => {
  it('analiza archivos subidos y registra el uso', async () => {
    const onRun = vi.fn()
    const user = userEvent.setup()
    render(<FileTypeDetector tool={tool} initialFiles={[]} onRun={onRun} />)
    await user.upload(screen.getByTestId('file-input'), [
      makeFile([...SIGNATURES.pdf], 'factura.pdf'),
      makeFile([...SIGNATURES.zip], 'renombrado.png'),
    ])
    const labels = await screen.findAllByTestId('detected-label')
    expect(labels.map((l) => l.textContent)).toEqual([
      expect.stringContaining('Documento PDF'),
      expect.stringContaining('Archivo ZIP'),
    ])
    expect(screen.getByText('Extensión incoherente')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('2 archivos analizados')
    expect(onRun).toHaveBeenCalledTimes(1)
  })

  it('procesa los archivos recibidos desde Universal Drop', async () => {
    const onRun = vi.fn()
    render(
      <FileTypeDetector
        tool={tool}
        initialFiles={[makeFile([...SIGNATURES.mp3], 'audio.mp3')]}
        onRun={onRun}
      />,
    )
    expect(await screen.findByText(/Audio MP3/)).toBeInTheDocument()
    await waitFor(() => expect(onRun).toHaveBeenCalledTimes(1))
  })
})
