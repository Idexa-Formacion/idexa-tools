import { hslToRgb, rgbToHsl, toHex, type RGB } from '../_shared/color'

export type Harmony =
  'analogous' | 'complementary' | 'triadic' | 'split' | 'tetradic' | 'monochromatic'

const rot = (h: number, d: number) => (((h + d) % 360) + 360) % 360

export function palette(base: RGB, harmony: Harmony): string[] {
  const { h, s, l } = rgbToHsl(base)
  const c = (hh: number, ss = s, ll = l) => toHex(hslToRgb({ h: hh, s: ss, l: ll }))
  switch (harmony) {
    case 'analogous':
      return [c(rot(h, -30)), c(rot(h, -15)), toHex(base), c(rot(h, 15)), c(rot(h, 30))]
    case 'complementary':
      return [
        c(h, s, Math.min(90, l + 20)),
        toHex(base),
        c(h, s, Math.max(10, l - 20)),
        c(rot(h, 180), s, Math.min(90, l + 15)),
        c(rot(h, 180)),
      ]
    case 'triadic':
      return [
        toHex(base),
        c(rot(h, 120)),
        c(rot(h, 240)),
        c(h, s, Math.min(95, l + 30)),
        c(h, s, Math.max(8, l - 30)),
      ]
    case 'split':
      return [
        toHex(base),
        c(rot(h, 150)),
        c(rot(h, 210)),
        c(h, s, Math.min(95, l + 30)),
        c(h, s, Math.max(8, l - 30)),
      ]
    case 'tetradic':
      return [
        toHex(base),
        c(rot(h, 90)),
        c(rot(h, 180)),
        c(rot(h, 270)),
        c(h, s, Math.min(95, l + 30)),
      ]
    case 'monochromatic':
      return [92, 75, 55, 38, 22].map((ll) => c(h, s, ll))
  }
}

export function toCssVariables(colors: string[], prefix = 'color'): string {
  return `:root {\n${colors.map((c, i) => `  --${prefix}-${i + 1}: ${c};`).join('\n')}\n}`
}
