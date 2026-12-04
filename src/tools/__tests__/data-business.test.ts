import { describe, expect, it } from 'vitest'
import { PDFDocument } from 'pdf-lib'
import { breakEven, profitAt } from '../break-even-calculator/breakeven'
import {
  analyzeTable,
  cleanTable,
  columnStats,
  decodeText,
  flatten,
  inferType,
  jsonToTable,
  parseCsv,
  parseNumber,
  tableToObjects,
  toCsv,
} from '../_shared/csv'
import { checkJson, sortKeys } from '../_shared/json-check'
import {
  amountInWords,
  eur,
  integerToWords,
  invoiceTotals,
  parseAmount,
  round2,
} from '../_shared/money'
import {
  expensesFromCsv,
  expensesToCsv,
  totalsByCategory,
} from '../expense-report-generator/expenses'
import { invoicePdf } from '../invoice-generator/pdf'
import { jsonSummary } from '../json-validator/summary'
import { matchesDeep, pathFor } from '../json-viewer/tree'
import {
  fromCostAndPrice,
  priceForMargin,
  priceForMarkup,
} from '../profit-margin-calculator/margin'

describe('CSV', () => {
  it('detecta el separador y respeta comillas y saltos de línea', () => {
    const t = parseCsv(
      'nombre;nota;comentario\r\nAna;8,5;"dice ""hola""; y adiós"\r\nLuis;7;"línea 1\nlínea 2"\r\n',
    )
    expect(t.delimiter).toBe(';')
    expect(t.headers).toEqual(['nombre', 'nota', 'comentario'])
    expect(t.rows).toEqual([
      ['Ana', '8,5', 'dice "hola"; y adiós'],
      ['Luis', '7', 'línea 1\nlínea 2'],
    ])
  })
  it('rellena filas cortas, nombra cabeceras vacías y funciona sin cabecera', () => {
    const t = parseCsv('a,,c\n1,2\n')
    expect(t.headers).toEqual(['a', 'Columna 2', 'c'])
    expect(t.rows[0]).toEqual(['1', '2', ''])
    expect(parseCsv('1,2\n3,4', { header: false }).rows).toHaveLength(2)
  })
  it('decodifica UTF-8 y Windows-1252 (Excel en español)', () => {
    expect(decodeText(new TextEncoder().encode('\uFEFFcañón')).text).toBe('cañón')
    const latin1 = new Uint8Array([0x63, 0x61, 0xf1, 0xf3, 0x6e, 0x20, 0x80])
    expect(decodeText(latin1)).toEqual({ text: 'cañón €', encoding: 'Windows-1252' })
  })
  it('genera CSV escapando comillas y separadores', () => {
    expect(toCsv(['a', 'b'], [['x;y', 'di "no"']], ';')).toBe('a;b\r\n"x;y";"di ""no"""')
  })
  it('interpreta números en formato español e internacional', () => {
    expect(parseNumber('1.234,56')).toBe(1234.56)
    expect(parseNumber('1,234.56')).toBe(1234.56)
    expect(parseNumber('3,5')).toBe(3.5)
    expect(parseNumber('-12 €')).toBe(-12)
    expect(parseNumber('1.000.000')).toBe(1000000)
    expect(parseNumber('2e3')).toBe(2000)
    expect(parseNumber('abc')).toBeNull()
    expect(parseNumber('')).toBeNull()
  })
  it('infiere tipos y calcula estadísticas', () => {
    expect(inferType(['1', '2,5', ''])).toBe('número')
    expect(inferType(['2026-01-02', '15/03/2026'])).toBe('fecha')
    expect(inferType(['sí', 'No'])).toBe('booleano')
    expect(inferType(['', ' '])).toBe('vacía')
    const s = columnStats('horas', ['10', '20', '30', '', '40'])
    expect(s).toMatchObject({
      type: 'número',
      filled: 4,
      empty: 1,
      min: 10,
      max: 40,
      mean: 25,
      median: 25,
      sum: 100,
    })
    const txt = columnStats('curso', ['Excel', 'Word', 'Excel'])
    expect(txt.top[0]).toEqual({ value: 'Excel', count: 2 })
    expect(analyzeTable(parseCsv('a,b\n1,x'))).toHaveLength(2)
  })
  it('limpia tablas', () => {
    const t = parseCsv('a, b ,c\n x , 1 ,\n x , 1 ,\n,,\n')
    const r = cleanTable(t, {
      trim: true,
      removeEmptyRows: true,
      removeDuplicates: true,
      removeEmptyColumns: true,
      collapseSpaces: true,
    })
    expect(r.table.headers).toEqual(['a', 'b'])
    expect(r.table.rows).toEqual([['x', '1']])
    expect(r.removedRows).toBe(1) // PapaParse ya omite la fila «,,» (vacía)
    expect(r.removedColumns).toBe(1)
  })
  it('convierte entre CSV y JSON', () => {
    const t = parseCsv('nombre,horas,activo\nAna,60,sí\nLuis,,no')
    expect(tableToObjects(t, true)).toEqual([
      { nombre: 'Ana', horas: 60, activo: true },
      { nombre: 'Luis', horas: null, activo: false },
    ])
    expect(tableToObjects(t, false)[0]).toEqual({ nombre: 'Ana', horas: '60', activo: 'sí' })
    expect(flatten({ a: { b: 1, c: [1, 2] }, d: null })).toEqual({
      'a.b': '1',
      'a.c': '1, 2',
      d: '',
    })
    expect(jsonToTable([{ a: 1 }, { b: { c: 2 } }])).toEqual({
      headers: ['a', 'b.c'],
      rows: [
        ['1', ''],
        ['', '2'],
      ],
    })
    expect(jsonToTable({ total: 2, items: [{ x: 1 }] }).headers).toEqual(['x'])
  })
})

describe('JSON', () => {
  it('acepta JSON válido', () => {
    expect(checkJson('{"a": [1, 2.5e3, true, null, "x\\n"]}')).toBeNull()
    expect(checkJson('  "texto"  ')).toBeNull()
  })
  it.each([
    ['{"a": 1,}', 1, 9, /sobrante/],
    ['{\n  "a": 1\n  "b": 2\n}', 3, 3, /«,» o «}»/],
    ["{'a': 1}", 1, 2, /comillas dobles/],
    ['[1, 2', 1, 6, /«,» o «]»|termina/],
    ['{"a": tru}', 1, 7, /true/],
    ['{"a": "sin cerrar}', 1, 19, /sin cerrar/],
    ['{"a": 01}', 1, 8, /«,» o «}»/],
    ['', 1, 1, /vacío/],
    ['{} x', 1, 4, /después/],
  ])('localiza el error en %j', (src, line, column, msg) => {
    const e = checkJson(src)
    expect(e).not.toBeNull()
    expect(e?.line).toBe(line)
    expect(e?.column).toBe(column)
    expect(e?.message).toMatch(msg)
  })
  it('ordena claves, resume y construye rutas', () => {
    expect(JSON.stringify(sortKeys({ b: 1, a: { d: 1, c: 2 } }))).toBe('{"a":{"c":2,"d":1},"b":1}')
    expect(jsonSummary({ a: [1, { b: 2 }] })).toEqual({
      root: 'objeto',
      depth: 4,
      objects: 2,
      arrays: 1,
      keys: 2,
      values: 2,
    })
    expect(pathFor(['alumnos', 0, 'nombre completo'])).toBe('$.alumnos[0]["nombre completo"]')
    expect(matchesDeep({ a: { b: 'Sevilla' } }, 'sevilla')).toBe(true)
    expect(matchesDeep({ a: 1 }, 'zzz')).toBe(false)
  })
})

describe('dinero y facturas', () => {
  it('calcula base por tipo de IVA, IRPF y descuentos con redondeo a céntimos', () => {
    const t = invoiceTotals(
      [
        { description: 'Curso', quantity: 2, price: 300, vat: 21, discount: 10 },
        { description: 'Libro', quantity: 3, price: 19.99, vat: 4, discount: 0 },
        { description: 'Tutoría', quantity: 1, price: 100, vat: 21, discount: 0 },
      ],
      15,
    )
    expect(t.byRate).toEqual([
      { rate: 21, base: 640, vat: 134.4 },
      { rate: 4, base: 59.97, vat: 2.4 },
    ])
    expect(t.base).toBe(699.97)
    expect(t.vat).toBe(136.8)
    expect(t.withholding).toBe(105)
    expect(t.total).toBe(731.77)
    expect(round2(1.005)).toBe(1.01)
  })
  it('formatea y lee importes', () => {
    expect(eur(1234.5).replace(/\s/g, ' ')).toMatch(/^1\.?234,50 €$/)
    expect(parseAmount('1.234,56 €')).toBe(1234.56)
    expect(parseAmount('12.5')).toBe(12.5)
    expect(parseAmount('abc')).toBeNaN()
  })
  it.each([
    [0, 'cero'],
    [1, 'uno'],
    [15, 'quince'],
    [21, 'veintiuno'],
    [30, 'treinta'],
    [45, 'cuarenta y cinco'],
    [100, 'cien'],
    [101, 'ciento uno'],
    [500, 'quinientos'],
    [999, 'novecientos noventa y nueve'],
    [1000, 'mil'],
    [1001, 'mil uno'],
    [21000, 'veintiún mil'],
    [31000, 'treinta y un mil'],
    [100000, 'cien mil'],
    [1000000, 'un millón'],
    [2500000, 'dos millones quinientos mil'],
    [21000021, 'veintiún millones veintiuno'],
  ])('%i en letras', (n, words) => {
    expect(integerToWords(n)).toBe(words)
  })
  it('importe en letras con euros y céntimos', () => {
    expect(amountInWords(1)).toBe('un euro')
    expect(amountInWords(21)).toBe('veintiún euros')
    expect(amountInWords(1234.56)).toBe(
      'mil doscientos treinta y cuatro euros con cincuenta y seis céntimos',
    )
    expect(amountInWords(0.01)).toBe('cero euros con un céntimo')
    expect(amountInWords(1000000)).toBe('un millón de euros')
    expect(amountInWords(31.21)).toBe('treinta y un euros con veintiún céntimos')
  })
  it('genera el PDF de una factura', async () => {
    const bytes = await invoicePdf({
      kind: 'factura',
      number: '2026-001',
      date: '2026-12-04',
      due: '2027-01-03',
      withholding: 15,
      payment: 'Transferencia',
      notes: 'Gracias — señor Muñoz',
      issuer: { name: 'IDEXA Formación', taxId: 'B00000000', address: 'Sevilla', contact: '' },
      client: { name: 'Cliente Ñandú 😀', taxId: '', address: '', contact: '' },
      lines: Array.from({ length: 40 }, (_, i) => ({
        description: `Concepto ${i + 1} con una descripción larga que ocupa varias líneas en la tabla`,
        quantity: 1,
        price: 10,
        vat: 21,
        discount: 0,
      })),
      logo: null,
    })
    const doc = await PDFDocument.load(bytes)
    expect(doc.getTitle()).toBe('Factura 2026-001')
    expect(doc.getPageCount()).toBeGreaterThan(1)
  })
})

describe('gastos y calculadoras', () => {
  it('agrupa gastos e importa/exporta CSV', () => {
    const items = [
      { date: '2026-11-03', concept: 'Tren', category: 'Desplazamiento', amount: 48.6 },
      { date: '2026-11-03', concept: 'Comida', category: 'Manutención', amount: 12.4 },
      { date: '2026-11-04', concept: 'Tren', category: 'Desplazamiento', amount: 20.1 },
    ]
    expect(totalsByCategory(items)).toEqual([
      { category: 'Desplazamiento', total: 68.7 },
      { category: 'Manutención', total: 12.4 },
    ])
    expect(expensesFromCsv(expensesToCsv(items))).toEqual(items)
    expect(() => expensesFromCsv('a;b\n1;2')).toThrow(/importe/)
  })
  it('margen frente a recargo', () => {
    expect(fromCostAndPrice(40, 65)).toMatchObject({ profit: 25 })
    expect(fromCostAndPrice(40, 65).margin).toBeCloseTo(38.46, 2)
    expect(fromCostAndPrice(40, 65).markup).toBeCloseTo(62.5)
    expect(priceForMargin(40, 50)).toBe(80)
    expect(priceForMarkup(40, 50)).toBe(60)
    expect(priceForMargin(40, 100)).toBeNaN()
  })
  it('punto de equilibrio', () => {
    const r = breakEven(6000, 180, 60)
    expect(r.units).toBe(50)
    expect(r.revenue).toBe(9000)
    expect(profitAt(50, 6000, 180, 60)).toBe(0)
    expect(profitAt(60, 6000, 180, 60)).toBe(1200)
    expect(breakEven(100, 10, 12).units).toBe(Infinity)
  })
})
