import { Delete, History } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { evaluate, formatResult } from './expression'

const KEYS = [
  '(',
  ')',
  '%',
  '÷',
  '7',
  '8',
  '9',
  '×',
  '4',
  '5',
  '6',
  '−',
  '1',
  '2',
  '3',
  '+',
  '0',
  ',',
  '^',
  '=',
]
const FUNCS = ['sqrt(', 'pi', 'ln(', 'log(', 'sin(', 'cos(']

export default function Calculator({ onRun }: ToolComponentProps) {
  const [expr, setExpr] = useState('')
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [history, setHistory] = useState<{ expr: string; result: string }[]>([])

  const update = (next: string) => {
    setExpr(next)
    setError('')
    try {
      setPreview(next.trim() ? formatResult(evaluate(next)) : '')
    } catch {
      setPreview('')
    }
  }
  const compute = () => {
    if (!expr.trim()) return
    try {
      const result = formatResult(evaluate(expr))
      setHistory((h) => [{ expr, result }, ...h].slice(0, 20))
      setExpr(result.replace(/\./g, ''))
      setPreview('')
      onRun()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Expresión no válida')
    }
  }
  const press = (k: string) => (k === '=' ? compute() : update(expr + k))
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      compute()
    }
    if (e.key === 'Escape') update('')
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <Panel>
        <div className="border-border bg-surface-2/50 rounded-lg border p-3 text-right">
          <label htmlFor="calc-input" className="sr-only">
            Expresión
          </label>
          <input
            id="calc-input"
            value={expr}
            onChange={(e) => update(e.target.value)}
            onKeyDown={onKeyDown}
            className="text-foreground w-full bg-transparent text-right font-mono text-2xl outline-none"
            placeholder="0"
            autoComplete="off"
            inputMode="decimal"
          />
          <p
            className={cn('h-5 text-sm', error ? 'text-destructive' : 'text-muted-foreground')}
            aria-live="polite"
            data-testid="calc-preview"
          >
            {error || (preview && `= ${preview}`)}
          </p>
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {FUNCS.map((f) => (
            <Button
              key={f}
              variant="ghost"
              size="sm"
              className="font-mono text-xs"
              onClick={() => press(f)}
            >
              {f.replace('(', '')}
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {KEYS.map((k) => (
            <Button
              key={k}
              variant={k === '=' ? 'primary' : /[\d,]/.test(k) ? 'secondary' : 'soft'}
              size="lg"
              className="text-lg"
              onClick={() => press(k)}
              aria-label={
                k === '−'
                  ? 'menos'
                  : k === '×'
                    ? 'por'
                    : k === '÷'
                      ? 'entre'
                      : k === '='
                        ? 'igual'
                        : undefined
              }
            >
              {k}
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <Button variant="ghost" onClick={() => update('')}>
            Borrar todo
          </Button>
          <Button variant="ghost" onClick={() => update(expr.slice(0, -1))}>
            <Delete aria-hidden /> Retroceso
          </Button>
        </div>
        <p className="text-muted-foreground text-xs">
          También con el teclado: Enter calcula, Esc borra. La coma y el punto valen como decimal.
        </p>
      </Panel>
      <Panel title="Historial de esta sesión">
        {history.length === 0 ? (
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <History className="size-4" aria-hidden /> Las operaciones aparecerán aquí. No se
            guardan al cerrar la página.
          </p>
        ) : (
          <ul className="divide-border divide-y">
            {history.map((h, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => update(h.expr)}
                  className="hover:text-primary flex w-full cursor-pointer justify-between gap-3 py-2 text-left font-mono text-sm"
                >
                  <span className="text-muted-foreground truncate">{h.expr}</span>
                  <span className="font-medium">= {h.result}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}
