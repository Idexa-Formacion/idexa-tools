export interface JsonError {
  message: string
  position: number
  line: number
  column: number
}

/** Valida JSON y devuelve la posición exacta del primer error (mismo resultado en todos los navegadores). */
export function checkJson(text: string): JsonError | null {
  let i = 0
  const fail = (message: string, at = i): never => {
    const before = text.slice(0, at)
    const line = before.split('\n').length
    const column = at - before.lastIndexOf('\n')
    throw { message, position: at, line, column } satisfies JsonError
  }
  const ws = () => {
    while (i < text.length && ' \t\n\r'.includes(text[i] as string)) i++
  }
  const literal = (word: string) => {
    if (text.startsWith(word, i)) i += word.length
    else fail(`Valor no válido. ¿Querías escribir «${word}»?`)
  }
  const string = () => {
    i++
    while (i < text.length) {
      const c = text[i] as string
      if (c === '"') {
        i++
        return
      }
      if (c === '\\') {
        const n = text[i + 1] ?? ''
        if ('"\\/bfnrt'.includes(n) && n) i += 2
        else if (n === 'u' && /^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) i += 6
        else fail('Secuencia de escape no válida')
        continue
      }
      if (c < ' ')
        fail('Carácter de control sin escapar dentro de una cadena (¿un salto de línea?)')
      i++
    }
    fail('Cadena sin cerrar: falta la comilla doble final')
  }
  const number = () => {
    const m = text.slice(i).match(/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/)
    if (!m) fail('Número no válido')
    i += (m as RegExpMatchArray)[0].length
  }
  const value = (): void => {
    ws()
    const c = text[i]
    if (c === '{') return object()
    if (c === '[') return array()
    if (c === '"') return string()
    if (c === '-' || (c !== undefined && c >= '0' && c <= '9')) return number()
    if (c === 't') return literal('true')
    if (c === 'f') return literal('false')
    if (c === 'n') return literal('null')
    if (c === "'") fail('Las cadenas JSON deben ir entre comillas dobles, no simples')
    if (c === undefined) fail('El JSON termina de forma inesperada')
    fail(`Carácter inesperado «${c}»`)
  }
  const object = () => {
    i++
    ws()
    if (text[i] === '}') {
      i++
      return
    }
    for (;;) {
      ws()
      if (text[i] !== '"')
        fail(
          text[i] === '}'
            ? 'Coma sobrante antes de «}»'
            : 'Se esperaba el nombre de una propiedad entre comillas dobles',
        )
      string()
      ws()
      if (text[i] !== ':') fail('Falta «:» tras el nombre de la propiedad')
      i++
      value()
      ws()
      if (text[i] === ',') {
        i++
        continue
      }
      if (text[i] === '}') {
        i++
        return
      }
      fail('Se esperaba «,» o «}»')
    }
  }
  const array = () => {
    i++
    ws()
    if (text[i] === ']') {
      i++
      return
    }
    for (;;) {
      ws()
      if (text[i] === ']') fail('Coma sobrante antes de «]»')
      value()
      ws()
      if (text[i] === ',') {
        i++
        continue
      }
      if (text[i] === ']') {
        i++
        return
      }
      fail('Se esperaba «,» o «]»')
    }
  }
  try {
    ws()
    if (i >= text.length) fail('El texto está vacío')
    value()
    ws()
    if (i < text.length) fail('Hay contenido después del final del JSON')
    return null
  } catch (e) {
    if (e && typeof e === 'object' && 'position' in e) return e as JsonError
    throw e
  }
}

/** Ordena claves de objetos recursivamente (útil para comparar JSON). */
export function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys)
  if (v && typeof v === 'object')
    return Object.fromEntries(
      Object.keys(v as object)
        .sort()
        .map((k) => [k, sortKeys((v as Record<string, unknown>)[k])]),
    )
  return v
}
