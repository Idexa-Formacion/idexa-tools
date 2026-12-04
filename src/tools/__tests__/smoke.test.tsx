import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getRunnableTools } from '@/catalog/registry'
import { renderApp } from '@/test/renderApp'

describe('todas las herramientas disponibles se cargan en su página', () => {
  it.each(getRunnableTools().map((t) => [t.slug, t.name]))('%s', async (slug, name) => {
    const { unmount } = renderApp(`/tools/${slug}`)
    expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument()
    await waitFor(
      () => expect(screen.queryByText('Cargando herramienta…')).not.toBeInTheDocument(),
      { timeout: 4000 },
    )
    expect(screen.queryByRole('alert', { name: /error/i })).not.toBeInTheDocument()
    expect(screen.queryByText(/ha encontrado un error/)).not.toBeInTheDocument()
    unmount()
  })
})
