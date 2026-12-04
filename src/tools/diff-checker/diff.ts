import { diffChars, diffLines, diffWordsWithSpace, type Change } from 'diff'

export type DiffMode = 'lines' | 'words' | 'chars'

export interface DiffResult {
  changes: Change[]
  added: number
  removed: number
  identical: boolean
}

export function computeDiff(
  a: string,
  b: string,
  mode: DiffMode,
  ignoreCase = false,
  ignoreWhitespace = false,
): DiffResult {
  const opts = { ignoreCase, ignoreWhitespace }
  const changes =
    mode === 'lines'
      ? diffLines(a, b, { ...opts, newlineIsToken: false })
      : mode === 'words'
        ? diffWordsWithSpace(a, b, opts)
        : diffChars(a, b, { ignoreCase })
  let added = 0
  let removed = 0
  for (const c of changes) {
    const units = mode === 'lines' ? (c.count ?? 0) : c.value.length
    if (c.added) added += units
    else if (c.removed) removed += units
  }
  return { changes, added, removed, identical: added === 0 && removed === 0 }
}

/** Formato unificado sencillo (+/-) para copiar o descargar. */
export function toUnified(changes: Change[]): string {
  return changes
    .flatMap((c) => {
      const prefix = c.added ? '+' : c.removed ? '-' : ' '
      return c.value
        .replace(/\n$/, '')
        .split('\n')
        .map((l) => `${prefix} ${l}`)
    })
    .join('\n')
}
