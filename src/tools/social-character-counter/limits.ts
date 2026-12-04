export interface SocialLimit {
  id: string
  name: string
  field: string
  limit: number
  /** Cómo cuenta la red: graphemes (lo percibido) o weighted (X/Twitter: URL = 23, CJK/emoji = 2). */
  counting: 'graphemes' | 'weighted'
  note?: string
}

/** Límites públicos de cada plataforma (revisar periódicamente: cambian). Última revisión: 2026-12. */
export const SOCIAL_LIMITS: SocialLimit[] = [
  {
    id: 'x',
    name: 'X (Twitter)',
    field: 'Post',
    limit: 280,
    counting: 'weighted',
    note: 'Cuentas sin suscripción. Los enlaces cuentan como 23.',
  },
  {
    id: 'linkedin-post',
    name: 'LinkedIn',
    field: 'Publicación',
    limit: 3000,
    counting: 'graphemes',
  },
  {
    id: 'linkedin-headline',
    name: 'LinkedIn',
    field: 'Titular del perfil',
    limit: 220,
    counting: 'graphemes',
  },
  { id: 'instagram', name: 'Instagram', field: 'Pie de foto', limit: 2200, counting: 'graphemes' },
  { id: 'instagram-bio', name: 'Instagram', field: 'Biografía', limit: 150, counting: 'graphemes' },
  { id: 'facebook', name: 'Facebook', field: 'Publicación', limit: 63206, counting: 'graphemes' },
  { id: 'threads', name: 'Threads', field: 'Publicación', limit: 500, counting: 'graphemes' },
  { id: 'bluesky', name: 'Bluesky', field: 'Publicación', limit: 300, counting: 'graphemes' },
  { id: 'tiktok', name: 'TikTok', field: 'Descripción', limit: 4000, counting: 'graphemes' },
  { id: 'youtube-title', name: 'YouTube', field: 'Título', limit: 100, counting: 'graphemes' },
  { id: 'youtube-desc', name: 'YouTube', field: 'Descripción', limit: 5000, counting: 'graphemes' },
  {
    id: 'meta-description',
    name: 'Google',
    field: 'Meta description (recomendado)',
    limit: 160,
    counting: 'graphemes',
  },
]

const URL_RE = /https?:\/\/[^\s]+/g

/** Recuento ponderado aproximado de X: URL = 23; caracteres fuera de Latin-1 y puntuación general = 2. */
export function weightedLength(text: string, graphemes: (s: string) => string[]): number {
  let total = 0
  const withoutUrls = text.replace(URL_RE, () => {
    total += 23
    return ''
  })
  for (const g of graphemes(withoutUrls)) {
    const cp = g.codePointAt(0) ?? 0
    const light =
      (cp >= 0 && cp <= 0x10ff) ||
      (cp >= 0x2000 && cp <= 0x200d) ||
      (cp >= 0x2010 && cp <= 0x201f) ||
      (cp >= 0x2032 && cp <= 0x2037)
    total += light ? 1 : 2
  }
  return total
}

export function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return Array.from(
      new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(text),
      (s) => s.segment,
    )
  }
  return Array.from(text)
}

export function lengthFor(limit: SocialLimit, text: string): number {
  return limit.counting === 'weighted'
    ? weightedLength(text, splitGraphemes)
    : splitGraphemes(text).length
}
