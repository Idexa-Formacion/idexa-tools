import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { isRunnable, tools } from '@/catalog/registry'
import { useFavorites } from '@/features/favorites/store'
import { useHistory } from '@/features/history/store'
import { useUi } from '@/features/ui/store'
import { makeFile, SIGNATURES } from '@/test/fixtures'
import { renderApp } from '@/test/renderApp'

beforeEach(() => {
  useFavorites.setState({ ids: [], hydrated: true })
  useHistory.setState({ entries: [], hydrated: true })
  useUi.setState({ searchOpen: false, mobileNavOpen: false })
})

describe('rutas', () => {
  it('renderiza el dashboard con datos reales del catálogo', async () => {
    renderApp('/')
    expect(
      await screen.findByRole('heading', { level: 1, name: /útiles, rápidas y privadas/ }),
    ).toBeInTheDocument()
    expect(screen.getByText('herramientas', { selector: 'dt' }).nextSibling).toHaveTextContent(
      String(tools.length),
    )
    expect(screen.getByTestId('universal-drop')).toBeInTheDocument()
    await waitFor(() => expect(document.title).toContain('Idexatools'))
  })

  it('muestra una página de categoría con sus herramientas', async () => {
    renderApp('/category/pdf')
    expect(await screen.findByRole('heading', { level: 1, name: 'PDF' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Unir PDF' })).toBeInTheDocument()
    // Enlace cruzado: Imágenes a PDF pertenece a Imágenes pero aparece también aquí.
    expect(screen.getByRole('link', { name: 'Imágenes a PDF' })).toBeInTheDocument()
  })

  const planned = tools.find((t) => !isRunnable(t))
  it.skipIf(!planned)('muestra una herramienta planificada sin simular funcionalidad', async () => {
    if (!planned) return
    renderApp(`/tools/${planned.slug}`)
    expect(await screen.findByRole('heading', { level: 1, name: planned.name })).toBeInTheDocument()
    expect(screen.getByText('Esta herramienta todavía no está disponible')).toBeInTheDocument()
    expect(screen.queryByTestId('file-input')).not.toBeInTheDocument()
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toContain(
      'noindex',
    )
  })

  it('carga de forma diferida una herramienta disponible', async () => {
    renderApp('/tools/file-type-detector')
    expect(
      await screen.findByText(/Arrastra archivos o haz clic para analizarlos/),
    ).toBeInTheDocument()
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://tools.idexaformacion.com/tools/file-type-detector',
    )
  })

  it('redirige los alias al slug canónico', async () => {
    const { router } = renderApp('/tools/text-diff')
    await waitFor(() => expect(router.state.location.pathname).toBe('/tools/diff-checker'))
  })

  it('muestra 404 en rutas, herramientas y categorías inexistentes', async () => {
    for (const path of ['/no-existe', '/tools/no-existe', '/category/no-existe']) {
      const { unmount } = renderApp(path)
      expect(await screen.findByText('No encontramos esta página')).toBeInTheDocument()
      unmount()
    }
  })

  it('filtra el catálogo y mantiene el filtro en la URL', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/tools')
    await user.type(await screen.findByLabelText('Filtrar herramientas'), 'qr')
    await waitFor(() => expect(router.state.location.search).toBe('?q=qr'))
    expect(screen.getByRole('link', { name: 'Generador de códigos QR' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'PDF' }))
    expect(await screen.findByText('No hay herramientas con estos filtros')).toBeInTheDocument()
  })
})

describe('favoritos e historial en la interfaz', () => {
  it('añade un favorito desde la tarjeta y aparece en /favorites', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/category/datos')
    await user.click(await screen.findByRole('button', { name: 'Añadir Visor de CSV a favoritos' }))
    expect(useFavorites.getState().ids).toEqual(['csv-viewer'])
    await act(() => router.navigate('/favorites'))
    expect(await screen.findByRole('link', { name: 'Visor de CSV' })).toBeInTheDocument()
  })

  it('el uso real de una herramienta aparece en /recent', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/tools/file-type-detector')
    await user.upload(
      await screen.findByTestId('file-input'),
      makeFile([...SIGNATURES.png], 'a.png'),
    )
    await screen.findByText(/Imagen PNG/)
    expect(useHistory.getState().entries[0]?.toolId).toBe('file-type-detector')
    await act(() => router.navigate('/recent'))
    expect(
      await screen.findByRole('link', { name: 'Detector de tipo de archivo' }),
    ).toBeInTheDocument()
    expect(screen.queryByText('a.png')).not.toBeInTheDocument()
  })
})

describe('Universal Drop', () => {
  it('detecta el archivo, propone herramientas y lo entrega a la elegida', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/')
    const drop = await screen.findByTestId('universal-drop')
    await user.upload(
      within(drop).getByTestId('file-input'),
      makeFile([...SIGNATURES.pdf], 'contrato.pdf'),
    )
    expect(await within(drop).findByText(/Documento PDF/)).toBeInTheDocument()
    expect(within(drop).getByRole('button', { name: /Abrir con Unir PDF/ })).toBeInTheDocument()
    await user.click(
      within(drop).getByRole('button', { name: /Abrir con Detector de tipo de archivo/ }),
    )
    await waitFor(() => expect(router.state.location.pathname).toBe('/tools/file-type-detector'))
    expect(await screen.findByTestId('detected-label')).toHaveTextContent(
      'Documento PDF · application/pdf',
    )
  })

  it('acepta archivos pegados con Ctrl/Cmd+V', async () => {
    renderApp('/')
    const drop = await screen.findByTestId('universal-drop')
    const file = makeFile([...SIGNATURES.png], 'imagen-pegada.png', 'image/png')
    const event = new Event('paste', { bubbles: true }) as Event & { clipboardData: unknown }
    event.clipboardData = { files: [file] }
    act(() => {
      document.body.dispatchEvent(event)
    })
    expect(await within(drop).findByText(/Imagen PNG/)).toBeInTheDocument()
  })
})

describe('buscador global', () => {
  it('se abre con Ctrl+K, busca y navega con el teclado', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/')
    await screen.findByTestId('universal-drop')
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    const input = await screen.findByRole('combobox')
    await user.type(input, 'json format')
    expect(await screen.findByRole('option', { name: /Formateador de JSON/ })).toBeInTheDocument()
    await user.keyboard('{Enter}')
    await waitFor(() => expect(router.state.location.pathname).toBe('/tools/json-formatter'))
    expect(useUi.getState().searchOpen).toBe(false)
  })

  it('muestra estado sin resultados', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await screen.findByTestId('universal-drop')
    fireEvent.keyDown(window, { key: 'k', metaKey: true })
    await user.type(await screen.findByRole('combobox'), 'qwertyzz')
    expect(await screen.findByText(/Sin resultados para/)).toBeInTheDocument()
  })

  it('no intercepta el atajo mientras se escribe en un campo', async () => {
    renderApp('/tools')
    const field = await screen.findByLabelText('Filtrar herramientas')
    field.focus()
    fireEvent.keyDown(field, { key: 'k', ctrlKey: true })
    expect(useUi.getState().searchOpen).toBe(false)
  })
})
