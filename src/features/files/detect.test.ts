import { describe, expect, it } from 'vitest'
import { bytes, makeFile, SIGNATURES, text } from '@/test/fixtures'
import { detectBySignature, detectFile, detectFormat, getExtension } from './detect'

describe('detectBySignature', () => {
  const cases: [keyof typeof SIGNATURES, string][] = [
    ['jpg', 'jpg'],
    ['png', 'png'],
    ['gif', 'gif'],
    ['webp', 'webp'],
    ['wav', 'wav'],
    ['avif', 'avif'],
    ['mp4', 'mp4'],
    ['mov', 'mov'],
    ['webm', 'webm'],
    ['pdf', 'pdf'],
    ['zip', 'zip'],
    ['mp3', 'mp3'],
    ['mp3Frame', 'mp3'],
    ['ttf', 'ttf'],
    ['otf', 'otf'],
    ['woff', 'woff'],
    ['woff2', 'woff2'],
  ]
  it.each(cases)('reconoce la firma de %s', (fixture, expected) => {
    expect(detectBySignature(bytes(SIGNATURES[fixture]))).toBe(expected)
  })

  it('devuelve null para bytes desconocidos o vacíos', () => {
    expect(detectBySignature(bytes([0x01, 0x02, 0x03, 0x04]))).toBeNull()
    expect(detectBySignature(new Uint8Array())).toBeNull()
  })
})

describe('detectFormat', () => {
  it('prioriza la firma sobre la extensión y marca la incoherencia', () => {
    const r = detectFormat({
      bytes: bytes(SIGNATURES.png),
      name: 'foto.jpg',
      declaredMime: 'image/jpeg',
    })
    expect(r.format).toBe('png')
    expect(r.method).toBe('signature')
    expect(r.mime).toBe('image/png')
    expect(r.extensionMismatch).toBe(true)
  })

  it('acepta extensiones alternativas coherentes (jpeg)', () => {
    const r = detectFormat({ bytes: bytes(SIGNATURES.jpg), name: 'foto.JPEG' })
    expect(r.format).toBe('jpg')
    expect(r.extensionMismatch).toBe(false)
  })

  it('no considera incoherentes los formatos basados en ZIP (docx, xlsx)', () => {
    const r = detectFormat({ bytes: bytes(SIGNATURES.zip), name: 'informe.docx' })
    expect(r.format).toBe('zip')
    expect(r.extensionMismatch).toBe(false)
  })

  it('detecta JSON por contenido aunque no tenga extensión', () => {
    const r = detectFormat({ bytes: text('{"a": [1, 2, 3]}'), name: 'datos' })
    expect(r.format).toBe('json')
    expect(r.method).toBe('content')
  })

  it('detecta CSV por estructura de columnas', () => {
    const r = detectFormat({ bytes: text('nombre;edad\nAna;34\nLuis;29\n'), name: 'export.txt' })
    expect(r.format).toBe('txt')
    const r2 = detectFormat({ bytes: text('nombre,edad\nAna,34\nLuis,29\n'), name: 'export' })
    expect(r2.format).toBe('csv')
  })

  it('respeta la extensión .csv para contenido textual', () => {
    expect(detectFormat({ bytes: text('a,b\n1,2'), name: 'x.csv' }).format).toBe('csv')
  })

  it('detecta SVG y XML por contenido', () => {
    const svg = '<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"></svg>'
    expect(detectFormat({ bytes: text(svg), name: 'icono.svg' }).format).toBe('svg')
    expect(detectFormat({ bytes: text('<svg viewBox="0 0 1 1"/>'), name: 'sin-ext' }).format).toBe(
      'svg',
    )
    expect(
      detectFormat({ bytes: text('<?xml version="1.0"?><feed/>'), name: 'a.xml' }).format,
    ).toBe('xml')
  })

  it('ignora la marca BOM UTF-8', () => {
    expect(detectFormat({ bytes: text('\uFEFF{"ok":true}'), name: 'a.json' }).format).toBe('json')
  })

  it('no confunde un SVG renombrado a PNG', () => {
    const r = detectFormat({
      bytes: text('<svg xmlns="http://www.w3.org/2000/svg"/>'),
      name: 'falso.png',
    })
    expect(r.format).toBe('svg')
    expect(r.extensionMismatch).toBe(true)
  })

  it('trata texto plano con extensión de texto como coherente', () => {
    const r = detectFormat({ bytes: text('Hola mundo, esto es una nota.'), name: 'notas.log' })
    expect(r.format).toBe('txt')
    expect(r.extensionMismatch).toBe(false)
  })

  it('devuelve desconocido para binario sin firma', () => {
    const r = detectFormat({ bytes: bytes([0x00, 0x13, 0x37, 0x00, 0xfe]), name: 'blob.bin' })
    expect(r.format).toBeNull()
    expect(r.kind).toBe('unknown')
    expect(r.method).toBe('none')
  })

  it('usa la extensión solo si el archivo está vacío', () => {
    const r = detectFormat({ bytes: new Uint8Array(), name: 'vacio.pdf' })
    expect(r.format).toBe('pdf')
    expect(r.method).toBe('extension')
  })

  it('tolera un carácter multibyte cortado al final del fragmento', () => {
    const full = text('Canción ñandú '.repeat(10))
    const cut = full.subarray(0, full.length - 1)
    expect(detectFormat({ bytes: cut, name: 'x.txt', truncated: true }).format).toBe('txt')
  })
})

describe('detectFile', () => {
  it('lee la cabecera de un File real', async () => {
    const r = await detectFile(makeFile([...SIGNATURES.pdf], 'contrato.pdf', 'application/pdf'))
    expect(r.format).toBe('pdf')
    expect(r.declaredMime).toBe('application/pdf')
  })
})

describe('getExtension', () => {
  it('extrae la extensión en minúsculas', () => {
    expect(getExtension('A.B.PNG')).toBe('png')
    expect(getExtension('.bashrc')).toBe('')
    expect(getExtension('sin')).toBe('')
    expect(getExtension('final.')).toBe('')
  })
})
