export interface JsonSummary {
  root: string
  depth: number
  objects: number
  arrays: number
  keys: number
  values: number
}

export function jsonSummary(data: unknown): JsonSummary {
  const s = { objects: 0, arrays: 0, keys: 0, values: 0, depth: 0 }
  const walk = (v: unknown, d: number) => {
    s.depth = Math.max(s.depth, d)
    if (Array.isArray(v)) {
      s.arrays++
      v.forEach((x) => walk(x, d + 1))
    } else if (v && typeof v === 'object') {
      s.objects++
      for (const [, x] of Object.entries(v)) {
        s.keys++
        walk(x, d + 1)
      }
    } else s.values++
  }
  walk(data, 1)
  const root = Array.isArray(data)
    ? 'lista'
    : data === null
      ? 'null'
      : typeof data === 'object'
        ? 'objeto'
        : typeof data === 'string'
          ? 'texto'
          : typeof data === 'number'
            ? 'número'
            : 'booleano'
  return { root, ...s }
}
