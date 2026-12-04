export type UrlMode = 'component' | 'full'

export function encodeUrl(text: string, mode: UrlMode): string {
  return mode === 'component' ? encodeURIComponent(text) : encodeURI(text)
}

export function decodeUrl(text: string, plusAsSpace: boolean): string {
  return decodeURIComponent(plusAsSpace ? text.replace(/\+/g, ' ') : text)
}

export interface ParsedUrl {
  protocol: string
  host: string
  pathname: string
  hash: string
  params: [string, string][]
}

export function parseUrl(text: string): ParsedUrl | null {
  try {
    const u = new URL(text.trim())
    return {
      protocol: u.protocol,
      host: u.host,
      pathname: decodeURIComponent(u.pathname),
      hash: u.hash,
      params: [...u.searchParams.entries()],
    }
  } catch {
    return null
  }
}
