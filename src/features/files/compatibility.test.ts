import { describe, expect, it } from 'vitest'
import { bytes, SIGNATURES, text } from '@/test/fixtures'
import { getCompatibleTools } from './compatibility'
import { detectFormat } from './detect'

describe('getCompatibleTools', () => {
  it('propone herramientas de PDF para un PDF y las genéricas al final', () => {
    const list = getCompatibleTools(
      detectFormat({ bytes: bytes(SIGNATURES.pdf), name: 'a.pdf' }),
    ).map((t) => t.id)
    expect(list).toEqual(expect.arrayContaining(['pdf-merger', 'pdf-viewer', 'file-type-detector']))
    expect(list.indexOf('pdf-merger')).toBeLessThan(list.indexOf('file-type-detector'))
    expect(list).not.toContain('image-resizer')
  })

  it('propone herramientas de imagen para un PNG', () => {
    const list = getCompatibleTools(
      detectFormat({ bytes: bytes(SIGNATURES.png), name: 'a.png' }),
    ).map((t) => t.id)
    expect(list).toContain('image-compressor')
    expect(list).not.toContain('pdf-merger')
  })

  it('ofrece solo herramientas genéricas para formatos desconocidos', () => {
    const list = getCompatibleTools(detectFormat({ bytes: bytes([0, 1, 2, 0]), name: 'x.bin' }))
    expect(list.every((t) => t.inputs.includes('*'))).toBe(true)
    expect(list.map((t) => t.id)).toContain('file-type-detector')
  })

  it('propone herramientas de datos para JSON', () => {
    const list = getCompatibleTools(detectFormat({ bytes: text('[1,2]'), name: 'a.json' })).map(
      (t) => t.id,
    )
    expect(list).toContain('json-formatter')
  })
})
