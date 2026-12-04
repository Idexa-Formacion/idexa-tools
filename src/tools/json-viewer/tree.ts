import { normalize } from '@/lib/utils'

/** Ruta estilo JSONPath: $.a.b[0]["con espacio"] */
export function pathFor(path: (string | number)[]): string {
  return (
    '$' +
    path
      .map((p) =>
        typeof p === 'number'
          ? `[${p}]`
          : /^[A-Za-z_$][\w$]*$/.test(p)
            ? `.${p}`
            : `[${JSON.stringify(p)}]`,
      )
      .join('')
  )
}

/** ¿Contiene el valor (o algún descendiente) la consulta en una clave o valor? */
export function matchesDeep(v: unknown, query: string, depth = 0): boolean {
  if (!query || depth > 50) return false
  if (v === null || typeof v !== 'object') return normalize(String(v)).includes(query)
  for (const [k, x] of Object.entries(v)) {
    if (normalize(k).includes(query) || matchesDeep(x, query, depth + 1)) return true
  }
  return false
}
