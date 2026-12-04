import { describe, expect, it } from 'vitest'
import { radiusCss } from '../border-radius-generator/radius'
import { shadowCss } from '../box-shadow-generator/shadow'
import { gradientCss } from '../gradient-generator/gradient'
import { palette, toCssVariables } from '../palette-generator/palette'
import { scaleCss, typeScale } from '../typography-scale-generator/scale'
import {
  contrastRatio,
  formatHsl,
  formatOklch,
  hslToRgb,
  parseColor,
  rgbToHsl,
  toHex,
  wcag,
} from '../_shared/color'

describe('color', () => {
  it('interpreta HEX, rgb() y hsl()', () => {
    expect(parseColor('#9850a8')).toEqual({ r: 152, g: 80, b: 168 })
    expect(parseColor('#fff')).toEqual({ r: 255, g: 255, b: 255 })
    expect(parseColor('rgb(10, 20, 30)')).toEqual({ r: 10, g: 20, b: 30 })
    expect(parseColor('rgb(10 20 30 / 50%)')?.a).toBe(0.5)
    expect(toHex(parseColor('hsl(0 100% 50%)') ?? { r: 0, g: 0, b: 0 })).toBe('#ff0000')
    expect(parseColor('rgb(300,0,0)')).toBeNull()
    expect(parseColor('morado')).toBeNull()
  })
  it('convierte entre espacios de color', () => {
    const c = { r: 152, g: 80, b: 168 }
    expect(toHex(hslToRgb(rgbToHsl(c)))).toBe('#9850a8')
    expect(formatHsl({ r: 255, g: 0, b: 0 })).toBe('hsl(0 100% 50%)')
    expect(formatOklch({ r: 255, g: 255, b: 255 })).toBe('oklch(100% 0 0)')
    expect(formatOklch({ r: 255, g: 0, b: 0 })).toBe('oklch(62.8% 0.258 29.2)')
  })
  it('calcula el contraste WCAG', () => {
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21)
    const r = wcag({ r: 118, g: 118, b: 118 }, { r: 255, g: 255, b: 255 })
    expect(r.ratio).toBeCloseTo(4.54, 2)
    expect(r).toMatchObject({ aaNormal: true, aaaNormal: false, aaLarge: true })
  })
})

describe('generadores CSS', () => {
  it('degradados', () => {
    expect(
      gradientCss('linear', 90, [
        { color: '#fff', position: 100 },
        { color: '#000', position: 0 },
      ]),
    ).toBe('linear-gradient(90deg, #000 0%, #fff 100%)')
    expect(
      gradientCss('radial', 0, [
        { color: '#000', position: 0 },
        { color: '#fff', position: 100 },
      ]),
    ).toBe('radial-gradient(circle, #000 0%, #fff 100%)')
  })
  it('sombras', () => {
    expect(
      shadowCss([
        { x: 0, y: 4, blur: 8, spread: -2, color: '#000000', opacity: 0.25, inset: false },
        { x: 1, y: 1, blur: 0, spread: 0, color: '#ffffff', opacity: 1, inset: true },
      ]),
    ).toBe('0px 4px 8px -2px rgb(0 0 0 / 0.25), inset 1px 1px 0px 0px rgb(255 255 255 / 1)')
  })
  it('border-radius abreviado', () => {
    expect(radiusCss({ tl: 8, tr: 8, br: 8, bl: 8 }, 'px')).toBe('8px')
    expect(radiusCss({ tl: 8, tr: 0, br: 8, bl: 0 }, 'px')).toBe('8px 0')
    expect(radiusCss({ tl: 1, tr: 2, br: 3, bl: 2 }, '%')).toBe('1% 2% 3%')
    expect(radiusCss({ tl: 1, tr: 2, br: 3, bl: 4 }, 'px')).toBe('1px 2px 3px 4px')
  })
  it('paletas armónicas', () => {
    const base = { r: 255, g: 0, b: 0 }
    expect(palette(base, 'complementary')[4]).toBe('#00ffff')
    expect(palette(base, 'triadic').slice(0, 3)).toEqual(['#ff0000', '#00ff00', '#0000ff'])
    for (const h of ['analogous', 'split', 'tetradic', 'monochromatic'] as const)
      expect(palette(base, h)).toHaveLength(5)
    expect(toCssVariables(['#000'])).toBe(':root {\n  --color-1: #000;\n}')
  })
  it('escala tipográfica', () => {
    const s = typeScale(16, 1.25)
    expect(s.find((x) => x.name === 'base')).toEqual({ name: 'base', px: 16, rem: 1 })
    expect(s.find((x) => x.name === 'lg')?.px).toBe(20)
    expect(s.find((x) => x.name === 'sm')?.px).toBe(12.8)
    expect(scaleCss(s)).toContain('--text-base: 1rem; /* 16px */')
  })
})
