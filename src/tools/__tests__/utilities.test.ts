import { describe, expect, it } from 'vitest'
import { simplify, nearestNamed } from '../aspect-ratio-calculator/ratio'
import { evaluate, formatResult } from '../calculator/expression'
import {
  addPercent,
  change,
  percentOf,
  reversePercent,
  subtractPercent,
  whatPercent,
} from '../percentage-calculator/percent'
import { emailPayload, phonePayload, wifiPayload } from '../qr-code-generator/qr'
import { convert, QUANTITIES } from '../unit-converter/units'

describe('calculadora', () => {
  it.each([
    ['2+3*4', 14],
    ['(2+3)*4', 20],
    ['2^3^2', 512],
    ['-2^2', -4],
    ['10/4', 2.5],
    ['3,5 + 1,5', 5],
    ['50%', 0.5],
    ['200 * 21%', 42],
    ['sqrt(16)+abs(-3)', 7],
    ['2pi', 2 * Math.PI],
    ['2(3+1)', 8],
    ['10 − 4 × 2 ÷ 4', 8],
    ['log(1000)', 3],
    ['ln(e)', 1],
  ])('%s = %s', (expr, expected) => {
    expect(evaluate(expr)).toBeCloseTo(expected as number, 10)
  })
  it('rechaza entradas peligrosas o no válidas', () => {
    expect(() => evaluate('alert(1)')).toThrow(/desconocida/)
    expect(() => evaluate('1/0')).toThrow(/cero/)
    expect(() => evaluate('2+')).toThrow()
    expect(() => evaluate('(1')).toThrow()
    expect(() => evaluate('1.2.3')).toThrow()
    expect(() => evaluate('window')).toThrow()
    expect(formatResult(0.1 + 0.2)).toBe('0,3')
  })
})

describe('conversor de unidades', () => {
  const q = (id: string) => {
    const found = QUANTITIES.find((x) => x.id === id)
    if (!found) throw new Error(id)
    return found
  }
  it('convierte con factores exactos', () => {
    expect(convert(q('length'), 1, 'mi', 'km')).toBeCloseTo(1.609344, 9)
    expect(convert(q('mass'), 1, 'kg', 'lb')).toBeCloseTo(2.2046226, 6)
    expect(convert(q('data'), 1, 'GiB', 'MB')).toBeCloseTo(1073.741824, 6)
    expect(convert(q('energy'), 1, 'kwh', 'kcal')).toBeCloseTo(860.42, 2)
  })
  it('convierte temperaturas', () => {
    expect(convert(q('temperature'), 100, 'c', 'f')).toBeCloseTo(212)
    expect(convert(q('temperature'), 32, 'f', 'k')).toBeCloseTo(273.15)
    expect(convert(q('temperature'), 0, 'k', 'c')).toBeCloseTo(-273.15)
  })
})

describe('proporciones y porcentajes', () => {
  it('simplifica proporciones', () => {
    expect(simplify(1920, 1080)).toEqual([16, 9])
    expect(simplify(1080, 1350)).toEqual([4, 5])
    expect(nearestNamed(1200, 628)).toContain('1.91:1')
  })
  it('calcula porcentajes', () => {
    expect(percentOf(21, 250)).toBe(52.5)
    expect(whatPercent(45, 180)).toBe(25)
    expect(change(80, 100)).toBe(25)
    expect(change(100, 80)).toBe(-20)
    expect(addPercent(100, 21)).toBeCloseTo(121)
    expect(subtractPercent(200, 15)).toBe(170)
    expect(reversePercent(121, 21)).toBeCloseTo(100)
    expect(whatPercent(1, 0)).toBeNaN()
  })
})

describe('códigos QR', () => {
  it('genera cargas Wi-Fi, email y teléfono estándar', () => {
    expect(
      wifiPayload({ ssid: 'IDEXA;Sevilla', password: 'p:a"ss\\', security: 'WPA', hidden: true }),
    ).toBe('WIFI:T:WPA;S:IDEXA\\;Sevilla;P:p\\:a\\"ss\\\\;H:true;;')
    expect(wifiPayload({ ssid: 'Libre', password: 'x', security: 'nopass', hidden: false })).toBe(
      'WIFI:T:nopass;S:Libre;;',
    )
    expect(emailPayload('a@b.es', 'Hola mundo', '')).toBe('mailto:a@b.es?subject=Hola%20mundo')
    expect(phonePayload('+34 600-00 00 00')).toBe('tel:+34600000000')
  })
})
