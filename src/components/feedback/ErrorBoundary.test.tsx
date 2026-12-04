import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { isChunkLoadError } from './chunkError'
import { ErrorBoundary } from './ErrorBoundary'

function Boom({ error }: { error: Error }): never {
  throw error
}

describe('ErrorBoundary', () => {
  afterEach(() => vi.restoreAllMocks())

  it('reconoce errores de carga de chunks de los principales navegadores', () => {
    expect(
      isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: /assets/x.js')),
    ).toBe(true)
    expect(isChunkLoadError(new TypeError('Importing a module script failed.'))).toBe(true)
    expect(isChunkLoadError(new Error('error loading dynamically imported module'))).toBe(true)
    expect(isChunkLoadError(new Error('Cannot read properties of undefined'))).toBe(false)
  })

  it('ofrece recargar la página cuando falla la descarga de una herramienta', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    render(
      <ErrorBoundary title="La herramienta ha encontrado un error">
        <Boom error={new TypeError('Failed to fetch dynamically imported module: /a.js')} />
      </ErrorBoundary>,
    )
    expect(screen.getByText('No se pudo cargar esta herramienta')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recargar página' })).toBeInTheDocument()
  })

  it('muestra el error genérico con reintento para el resto de fallos', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    render(
      <ErrorBoundary title="La herramienta ha encontrado un error">
        <Boom error={new Error('fallo interno')} />
      </ErrorBoundary>,
    )
    expect(screen.getByText('La herramienta ha encontrado un error')).toBeInTheDocument()
    expect(screen.getByText('fallo interno')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })
})
