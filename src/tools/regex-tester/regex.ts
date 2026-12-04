export interface RegexMatch {
  index: number
  end: number
  text: string
  groups: (string | undefined)[]
  named: Record<string, string | undefined>
}

export interface RegexResult {
  matches: RegexMatch[]
  truncated: boolean
  replaced?: string
  error?: string
}

export const MAX_MATCHES = 1000

/** Ejecuta una expresión regular de forma acotada (pensado para ejecutarse en un Web Worker). */
export function runRegex(
  pattern: string,
  flags: string,
  text: string,
  replacement?: string,
): RegexResult {
  let re: RegExp
  try {
    re = new RegExp(pattern, flags.includes('g') ? flags : `${flags}g`)
  } catch (e) {
    return { matches: [], truncated: false, error: e instanceof Error ? e.message : String(e) }
  }
  const matches: RegexMatch[] = []
  let truncated = false
  if (pattern !== '') {
    for (const m of text.matchAll(re)) {
      if (matches.length >= MAX_MATCHES) {
        truncated = true
        break
      }
      const index = m.index ?? 0
      matches.push({
        index,
        end: index + m[0].length,
        text: m[0],
        groups: m.slice(1),
        named: { ...(m.groups ?? {}) },
      })
      if (!flags.includes('g')) break
    }
  }
  let replaced: string | undefined
  if (replacement !== undefined && pattern !== '') {
    const single = new RegExp(pattern, flags)
    replaced = text.replace(single, replacement)
  }
  return { matches, truncated, replaced }
}
