export interface RGB {
  r: number
  g: number
  b: number
  a?: number
}
export interface HSL {
  h: number
  s: number
  l: number
}

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))

export function parseColor(input: string): RGB | null {
  const s = input.trim().toLowerCase()
  let m = s.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/)
  if (m) {
    let hex = m[1] as string
    if (hex.length <= 4) hex = [...hex].map((c) => c + c).join('')
    const n = (i: number) => parseInt(hex.slice(i, i + 2), 16)
    return { r: n(0), g: n(2), b: n(4), ...(hex.length === 8 ? { a: n(6) / 255 } : {}) }
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/)
  if (m) {
    const [r, g, b] = [m[1], m[2], m[3]].map(Number) as [number, number, number]
    if ([r, g, b].some((v) => v > 255)) return null
    const a = m[4]
      ? m[4].endsWith('%')
        ? Number(m[4].slice(0, -1)) / 100
        : Number(m[4])
      : undefined
    return { r, g, b, ...(a !== undefined ? { a } : {}) }
  }
  m = s.match(
    /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:[\s,/]+([\d.]+%?))?\s*\)$/,
  )
  if (m) return hslToRgb({ h: Number(m[1]), s: Number(m[2]), l: Number(m[3]) })
  return null
}

export function toHex({ r, g, b }: RGB): string {
  return `#${[r, g, b]
    .map((v) =>
      Math.round(clamp(v, 0, 255))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const [R, G, B] = [r / 255, g / 255, b / 255]
  const max = Math.max(R, G, B)
  const min = Math.min(R, G, B)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    h = max === R ? (G - B) / d + (G < B ? 6 : 0) : max === G ? (B - R) / d + 2 : (R - G) / d + 4
    h *= 60
  }
  return { h: Math.round(h * 10) / 10, s: Math.round(s * 1000) / 10, l: Math.round(l * 1000) / 10 }
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const S = clamp(s / 100)
  const L = clamp(l / 100)
  const k = (n: number) => (n + h / 30) % 12
  const a = S * Math.min(L, 1 - L)
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) }
}

const lin = (c: number) => {
  const v = c / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

/** Luminancia relativa WCAG 2.x. */
export function luminance({ r, g, b }: RGB): number {
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

export function contrastRatio(a: RGB, b: RGB): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (l1 + 0.05) / (l2 + 0.05)
}

export interface WcagResult {
  ratio: number
  aaNormal: boolean
  aaLarge: boolean
  aaaNormal: boolean
  aaaLarge: boolean
  ui: boolean
}

export function wcag(fg: RGB, bg: RGB): WcagResult {
  const ratio = contrastRatio(fg, bg)
  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaaNormal: ratio >= 7,
    aaaLarge: ratio >= 4.5,
    ui: ratio >= 3,
  }
}

/** sRGB → OKLCH (Björn Ottosson). */
export function rgbToOklch({ r, g, b }: RGB): { l: number; c: number; h: number } {
  const [R, G, B] = [lin(r), lin(g), lin(b)]
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const C = Math.sqrt(A * A + Bb * Bb)
  let H = (Math.atan2(Bb, A) * 180) / Math.PI
  if (H < 0) H += 360
  return {
    l: Math.round(L * 1000) / 10,
    c: Math.round(C * 1000) / 1000,
    h: C < 0.0001 ? 0 : Math.round(H * 10) / 10,
  }
}

export function formatRgb({ r, g, b }: RGB): string {
  return `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`
}
export function formatHsl(c: RGB): string {
  const { h, s, l } = rgbToHsl(c)
  return `hsl(${h} ${s}% ${l}%)`
}
export function formatOklch(c: RGB): string {
  const { l, c: ch, h } = rgbToOklch(c)
  return `oklch(${l}% ${ch} ${h})`
}

export function mix(a: RGB, b: RGB, t: number): RGB {
  return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t }
}

export function readableTextOn(bg: RGB): string {
  return contrastRatio(bg, { r: 255, g: 255, b: 255 }) >= contrastRatio(bg, { r: 0, g: 0, b: 0 })
    ? '#ffffff'
    : '#000000'
}
