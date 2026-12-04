import { useEffect } from 'react'
import { site } from '@/config/site'

interface Meta {
  title?: string
  description?: string
  /** Ruta canónica (sin dominio). */
  path: string
  noindex?: boolean
}

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

/** Metadatos únicos por página: título, descripción, canonical, Open Graph y robots. */
export function useDocumentMeta({
  title,
  description = site.defaultDescription,
  path,
  noindex,
}: Meta) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} · ${site.name}`
      : `${site.name} — ${site.tagline.replace(/\.$/, '')}`
    document.title = fullTitle
    const url = `${site.url}${path === '/' ? '/' : path}`
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[property="og:url"]', 'property', 'og:url', url)
    setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, follow' : 'index, follow')
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = url
  }, [title, description, path, noindex])
}
