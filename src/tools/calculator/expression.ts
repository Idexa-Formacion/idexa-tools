/**
 * Evaluador de expresiones matemáticas seguro (descenso recursivo, sin eval).
 * Admite + − × ÷ ^ %, paréntesis, decimales con punto o coma, constantes pi/e
 * y funciones sqrt, abs, round, floor, ceil, sin, cos, tan, log (base 10), ln, exp.
 */
const FUNCS: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt,
  abs: Math.abs,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  log: Math.log10,
  ln: Math.log,
  exp: Math.exp,
}
const CONSTS: Record<string, number> = { pi: Math.PI, π: Math.PI, e: Math.E }

type Token =
  { type: 'num'; value: number } | { type: 'op'; value: string } | { type: 'id'; value: string }

export function tokenize(input: string): Token[] {
  const s = input.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
  const tokens: Token[] = []
  let i = 0
  while (i < s.length) {
    const c = s[i] as string
    if (/\s/.test(c)) {
      i++
      continue
    }
    if (/[\d.,]/.test(c)) {
      let j = i
      while (j < s.length && /[\d.,]/.test(s[j] as string)) j++
      const raw = s.slice(i, j).replace(',', '.')
      if ((raw.match(/\./g) ?? []).length > 1 || raw === '.')
        throw new Error(`Número no válido: ${s.slice(i, j)}`)
      tokens.push({ type: 'num', value: Number(raw) })
      i = j
      continue
    }
    if (/[a-zπ]/i.test(c)) {
      let j = i
      while (j < s.length && /[a-zπ]/i.test(s[j] as string)) j++
      tokens.push({ type: 'id', value: s.slice(i, j).toLowerCase() })
      i = j
      continue
    }
    if ('+-*/^%()'.includes(c)) {
      tokens.push({ type: 'op', value: c })
      i++
      continue
    }
    throw new Error(`Carácter no permitido: «${c}»`)
  }
  return tokens
}

export function evaluate(input: string): number {
  const tokens = tokenize(input)
  let pos = 0
  const peek = () => tokens[pos]
  const eatOp = (v: string) => {
    const t = peek()
    if (t?.type === 'op' && t.value === v) {
      pos++
      return true
    }
    return false
  }
  // expr := term (('+'|'-') term)*
  const expr = (): number => {
    let v = term()
    for (;;) {
      if (eatOp('+')) v += term()
      else if (eatOp('-')) v -= term()
      else return v
    }
  }
  // term := unary (('*'|'/') unary | implicit)*
  const term = (): number => {
    let v = unary()
    for (;;) {
      if (eatOp('*')) v *= unary()
      else if (eatOp('/')) {
        const d = unary()
        if (d === 0) throw new Error('División por cero')
        v /= d
      } else {
        const t = peek()
        // multiplicación implícita: 2(3), 2pi, (1)(2)
        if (t && (t.type === 'id' || (t.type === 'op' && t.value === '('))) v *= unary()
        else return v
      }
    }
  }
  const unary = (): number => {
    if (eatOp('-')) return -unary()
    if (eatOp('+')) return unary()
    return power()
  }
  const power = (): number => {
    const base = postfix()
    if (eatOp('^')) return base ** unary()
    return base
  }
  const postfix = (): number => {
    let v = primary()
    while (eatOp('%')) v /= 100
    return v
  }
  const primary = (): number => {
    const t = peek()
    if (!t) throw new Error('Expresión incompleta')
    if (t.type === 'num') {
      pos++
      return t.value
    }
    if (t.type === 'id') {
      pos++
      if (t.value in CONSTS) return CONSTS[t.value] as number
      const fn = FUNCS[t.value]
      if (!fn) throw new Error(`Función desconocida: ${t.value}`)
      if (!eatOp('(')) throw new Error(`Falta «(» tras ${t.value}`)
      const arg = expr()
      if (!eatOp(')')) throw new Error('Falta «)»')
      return fn(arg)
    }
    if (eatOp('(')) {
      const v = expr()
      if (!eatOp(')')) throw new Error('Falta «)»')
      return v
    }
    throw new Error(`Símbolo inesperado: «${t.value}»`)
  }
  if (tokens.length === 0) throw new Error('Expresión vacía')
  const result = expr()
  if (pos < tokens.length) throw new Error(`Símbolo inesperado: «${String(tokens[pos]?.value)}»`)
  if (!Number.isFinite(result)) throw new Error('Resultado no finito')
  return result
}

export function formatResult(n: number): string {
  const rounded = Math.round(n * 1e12) / 1e12
  return rounded.toLocaleString('es-ES', { maximumFractionDigits: 12 })
}
