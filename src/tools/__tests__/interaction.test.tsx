import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { useHistory } from '@/features/history/store'
import { renderApp } from '@/test/renderApp'

beforeEach(() => useHistory.setState({ entries: [], hydrated: true }))

const output = () => screen.getByTestId('tool-output') as HTMLTextAreaElement

describe('interacción real con herramientas', () => {
  it('contador de palabras calcula en vivo y registra un único uso', async () => {
    const user = userEvent.setup()
    renderApp('/tools/word-counter')
    await user.type(await screen.findByLabelText('Texto'), 'Uno dos tres. Cuatro')
    expect(screen.getByTestId('stat-Palabras')).toHaveTextContent('4')
    expect(screen.getByTestId('stat-Frases')).toHaveTextContent('2')
    expect(useHistory.getState().entries).toEqual([
      expect.objectContaining({ toolId: 'word-counter', count: 1 }),
    ])
  })

  it('eliminar duplicados produce la salida esperada', async () => {
    renderApp('/tools/remove-duplicate-lines')
    fireEvent.change(await screen.findByLabelText('Líneas'), { target: { value: 'a\nb\na\nc\nb' } })
    expect(output().value).toBe('a\nb\nc')
  })

  it('el probador de regex resalta coincidencias', async () => {
    renderApp('/tools/regex-tester')
    await waitFor(
      () => expect(screen.getByTestId('match-count')).toHaveTextContent('2 coincidencias'),
      { timeout: 3000 },
    )
  })

  it('la calculadora evalúa con Enter', async () => {
    const user = userEvent.setup()
    renderApp('/tools/calculator')
    const input = await screen.findByLabelText('Expresión')
    await user.type(input, '(2+3)*4{Enter}')
    expect(input).toHaveValue('20')
  })

  it('el generador de contraseñas respeta la longitud', async () => {
    renderApp('/tools/password-generator')
    const pwd = await screen.findByTestId('password')
    expect(pwd.textContent).toHaveLength(20)
  })

  it('el conversor de unidades convierte en vivo', async () => {
    const user = userEvent.setup()
    renderApp('/tools/unit-converter')
    const value = await screen.findByLabelText('Valor')
    await user.clear(value)
    await user.type(value, '10')
    expect(screen.getByTestId('unit-result')).toHaveTextContent('32,8083989501')
  })

  it('el comprobador de contraste calcula la relación', async () => {
    renderApp('/tools/contrast-checker')
    fireEvent.change(await screen.findByLabelText('Color del texto'), { target: { value: '#000' } })
    expect(screen.getByTestId('contrast-ratio')).toHaveTextContent('21.00:1')
  })

  it('el decodificador JWT muestra el payload', async () => {
    renderApp('/tools/jwt-decoder')
    const token =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'
    fireEvent.change(await screen.findByLabelText('Token JWT'), { target: { value: token } })
    expect(await screen.findByTestId('jwt-payload')).toHaveTextContent('"name": "John Doe"')
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Secreto compartido'), 'your-256-bit-secret')
    await user.click(screen.getByRole('button', { name: 'Verificar' }))
    expect(await screen.findByText('Firma válida')).toBeInTheDocument()
  })

  it('el redactor oculta datos', async () => {
    renderApp('/tools/text-redactor')
    fireEvent.change(await screen.findByLabelText('Texto con datos personales'), {
      target: { value: 'Escribe a ana@idexa.es' },
    })
    expect(output().value).toBe('Escribe a [EMAIL]')
  })

  it('el generador de QR produce un SVG', async () => {
    renderApp('/tools/qr-code-generator')
    const preview = await screen.findByTestId('qr-preview', {}, { timeout: 3000 })
    expect(preview.querySelector('svg')).not.toBeNull()
  })

  it('carga un archivo de texto en el formateador SQL', async () => {
    const user = userEvent.setup()
    renderApp('/tools/sql-formatter')
    await user.upload(
      await screen.findByTestId('text-file-input'),
      new File(['select 1'], 'q.sql', { type: 'text/plain' }),
    )
    await waitFor(() => expect(output().value).toBe('SELECT\n  1'))
  })

  it('los archivos de Universal Drop llegan a una herramienta de texto', async () => {
    const { useFileHandoff } = await import('@/features/drop/store')
    act(() =>
      useFileHandoff
        .getState()
        .handOff('word-counter', [
          new File(['hola mundo bonito'], 'a.txt', { type: 'text/plain' }),
        ]),
    )
    renderApp('/tools/word-counter')
    await waitFor(() => expect(screen.getByTestId('stat-Palabras')).toHaveTextContent('3'))
  })
})
