import { describe, expect, it } from 'vitest'
import { searchTools } from './search'

const ids = (q: string) => searchTools(q).map((t) => t.id)

describe('searchTools', () => {
  it('devuelve vacío sin consulta', () => {
    expect(searchTools('   ')).toEqual([])
  })

  it('busca por nombre en español sin acentos ni mayúsculas', () => {
    expect(ids('CONTRASEÑA')[0]).toBe('password-generator')
    expect(ids('imagenes')).toContain('image-compressor')
  })

  it('busca por nombre en inglés', () => {
    expect(ids('merger')[0]).toBe('pdf-merger')
  })

  it('busca por extensión con o sin punto', () => {
    expect(ids('.png')).toContain('image-converter')
    expect(ids('csv')).toEqual(expect.arrayContaining(['csv-viewer', 'json-to-csv']))
  })

  it('busca por categoría y por etiquetas', () => {
    expect(ids('seguridad')).toContain('password-generator')
    expect(ids('sha256')).toContain('hash-generator')
  })

  it('exige que coincidan todos los términos', () => {
    const r = ids('unir pdf')
    expect(r[0]).toBe('pdf-merger')
    expect(r).not.toContain('csv-viewer')
  })

  it('devuelve vacío cuando nada coincide', () => {
    expect(searchTools('zzzxxyy')).toEqual([])
  })

  it('encuentra herramientas fusionadas por su nombre antiguo', () => {
    expect(ids('text diff')).toContain('diff-checker')
    expect(ids('jwt inspector')).toContain('jwt-decoder')
  })
})
