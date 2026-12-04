import { readFileSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import { moveItem } from '../_shared/list'
import {
  buildFromPages,
  chunkPages,
  loadPdf,
  mergePdfs,
  optimizeLossless,
  parseGroups,
  parsePageList,
} from '../_shared/pdf'
import { layoutImage } from '../images-to-pdf/layout'

const fixture = (name: string) => new Uint8Array(readFileSync(`e2e/fixtures/${name}`))

describe('rangos de páginas', () => {
  it('interpreta listas y rangos humanos', () => {
    expect(parsePageList('', 4)).toEqual([0, 1, 2, 3])
    expect(parsePageList('todas', 2)).toEqual([0, 1])
    expect(parsePageList('1-3, 5', 6)).toEqual([0, 1, 2, 4])
    expect(parsePageList('4-', 6)).toEqual([3, 4, 5])
    expect(parsePageList('-2', 6)).toEqual([0, 1])
    expect(parsePageList('3-1', 6)).toEqual([2, 1, 0])
    expect(parsePageList(' 2 ; 2 ', 3)).toEqual([1, 1])
  })
  it('rechaza páginas fuera de rango o texto no válido', () => {
    expect(() => parsePageList('9', 5)).toThrow(/no existe/)
    expect(() => parsePageList('1-9', 5)).toThrow(/fuera/)
    expect(() => parsePageList('a-b', 5)).toThrow(/No se entiende/)
  })
  it('agrupa para dividir', () => {
    expect(parseGroups('1-2; 3-', 5)).toEqual([
      [0, 1],
      [2, 3, 4],
    ])
    expect(chunkPages(5, 2)).toEqual([[0, 1], [2, 3], [4]])
  })
})

describe('operaciones con pdf-lib', () => {
  it('abre documentos y explica errores de cifrado o daño', async () => {
    expect((await loadPdf(fixture('five-pages.pdf'))).getPageCount()).toBe(5)
    await expect(loadPdf(fixture('encrypted.pdf'))).rejects.toThrow(/contraseña|cifrado/)
    await expect(loadPdf(fixture('damaged.pdf'))).rejects.toThrow(/dañado/)
    await expect(loadPdf(new TextEncoder().encode('hola'))).rejects.toThrow(/dañado/)
  })

  it('une documentos con páginas seleccionadas', async () => {
    const a = await loadPdf(fixture('five-pages.pdf'))
    const b = await loadPdf(fixture('two-pages-letter.pdf'))
    const out = await PDFDocument.load(await mergePdfs([{ doc: a, pages: [0, 4] }, { doc: b }]))
    expect(out.getPageCount()).toBe(4)
    expect(out.getPage(2).getSize()).toEqual({ width: 612, height: 792 })
    expect(Math.round(out.getPage(0).getSize().width)).toBe(595)
  })

  it('extrae, reordena y gira páginas sin recomprimir', async () => {
    const src = await loadPdf(fixture('five-pages.pdf'))
    const out = await PDFDocument.load(
      await buildFromPages(src, [
        { index: 4, rotate: 90 },
        { index: 0, rotate: 0 },
        { index: 2, rotate: 270 },
      ]),
    )
    expect(out.getPageCount()).toBe(3)
    expect(out.getPage(0).getRotation().angle).toBe(90)
    expect(out.getPage(1).getRotation().angle).toBe(0)
    expect(out.getPage(2).getRotation().angle).toBe(270)
  })

  it('la optimización sin pérdida elimina metadatos y mantiene las páginas', async () => {
    const doc = await loadPdf(fixture('five-pages.pdf'))
    expect(doc.getAuthor()).toBe('Autor Secreto')
    const out = await PDFDocument.load(await optimizeLossless(doc))
    expect(out.getPageCount()).toBe(5)
    expect(out.getAuthor() ?? '').toBe('')
  })
})

describe('imágenes a PDF', () => {
  it('encaja la imagen en A4 con márgenes y orientación automática', () => {
    const l = layoutImage(1600, 1200, 'a4', 'auto', 20)
    expect(Math.round(l.pageW)).toBe(842)
    expect(Math.round(l.pageH)).toBe(595)
    expect(l.w / l.h).toBeCloseTo(4 / 3)
    expect(Math.round(l.x)).toBeGreaterThanOrEqual(20)
    expect(l.h).toBeLessThanOrEqual(l.pageH - 40 + 0.001)
  })
  it('modo «tamaño de imagen» usa la imagen como página', () => {
    expect(layoutImage(300, 200, 'fit', 'auto', 10)).toEqual({
      pageW: 320,
      pageH: 220,
      x: 10,
      y: 10,
      w: 300,
      h: 200,
    })
  })
  it('mueve elementos en listas', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b'])
  })
})
