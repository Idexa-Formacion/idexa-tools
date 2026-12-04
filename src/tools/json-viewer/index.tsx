import { ChevronDown, ChevronRight, Search } from 'lucide-react'
import { memo, useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import type { ToolComponentProps } from '@/catalog/types'
import { InputField, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { useInitialText } from '@/lib/textFile'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { cn, normalize } from '@/lib/utils'
import { checkJson } from '../_shared/json-check'
import { matchesDeep, pathFor } from './tree'

const Node = memo(function Node({
  name,
  value,
  path,
  depth,
  query,
  expandAll,
}: {
  name: string
  value: unknown
  path: (string | number)[]
  depth: number
  query: string
  expandAll: number
}) {
  const isObj = value !== null && typeof value === 'object'
  const [open, setOpen] = useState(depth < 2)
  const [lastExpand, setLastExpand] = useState(expandAll)
  if (lastExpand !== expandAll) {
    setLastExpand(expandAll)
    setOpen(expandAll > 0)
  }
  const visibleOpen = open || (query !== '' && isObj && matchesDeep(value, query))
  const label = name !== '' && (
    <span
      className={cn(
        'text-primary font-medium',
        query && normalize(name).includes(query) && 'bg-accent/40 rounded',
      )}
    >
      {name}
      <span className="text-muted-foreground">: </span>
    </span>
  )
  const copyPath = () =>
    void navigator.clipboard
      .writeText(pathFor(path))
      .then(() => toast.success(`Ruta copiada: ${pathFor(path)}`))
  if (!isObj) {
    const text = typeof value === 'string' ? `"${value}"` : String(value)
    const color =
      typeof value === 'string'
        ? 'text-success'
        : typeof value === 'number'
          ? 'text-[#1f5f8b] dark:text-[#8cc4ea]'
          : 'text-[#a3213a] dark:text-[#f59aab]'
    return (
      <li className="py-0.5 pl-5">
        <button
          type="button"
          onClick={copyPath}
          className="min-h-6 cursor-pointer text-left hover:underline"
          title="Copiar ruta"
        >
          {label}
        </button>
        <span
          className={cn(color, query && normalize(text).includes(query) && 'bg-accent/40 rounded')}
        >
          {text}
        </span>
      </li>
    )
  }
  const entries = Array.isArray(value)
    ? value.map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>)
  return (
    <li className="py-0.5">
      <button
        type="button"
        onClick={() => setOpen(!visibleOpen)}
        aria-expanded={visibleOpen}
        className="hover:bg-surface-2 flex min-h-6 cursor-pointer items-center gap-1 rounded"
      >
        {visibleOpen ? (
          <ChevronDown className="text-muted-foreground size-4" aria-hidden />
        ) : (
          <ChevronRight className="text-muted-foreground size-4" aria-hidden />
        )}
        {label}
        <span className="text-muted-foreground">
          {Array.isArray(value) ? `[${entries.length}]` : `{${entries.length}}`}
        </span>
      </button>
      {visibleOpen && (
        <ul className="border-border ml-2 border-l pl-2">
          {entries.slice(0, 1000).map(([k, v]) => (
            <Node
              key={k}
              name={k}
              value={v}
              path={[...path, Array.isArray(value) ? Number(k) : k]}
              depth={depth + 1}
              query={query}
              expandAll={expandAll}
            />
          ))}
          {entries.length > 1000 && (
            <li className="text-muted-foreground pl-5 text-xs">
              … {entries.length - 1000} elementos más
            </li>
          )}
        </ul>
      )}
    </li>
  )
})

export default function JsonViewer({ initialFiles, onRun }: ToolComponentProps) {
  const [src, setSrc] = useState('')
  const [query, setQuery] = useState('')
  const [expandAll, setExpandAll] = useState(0)
  useInitialText(
    initialFiles,
    useCallback((t: string) => setSrc(t), []),
  )
  const parsed = useMemo(() => {
    if (!src.trim()) return null
    const err = checkJson(src)
    return err
      ? { error: `Línea ${err.line}, columna ${err.column}: ${err.message}` }
      : { data: JSON.parse(src) as unknown }
  }, [src])
  useRecordOnce(onRun, Boolean(parsed && 'data' in parsed))
  return (
    <ToolStack>
      <Panel>
        <TextAreaField
          label="JSON"
          mono
          rows={6}
          value={src}
          onChange={(e) => setSrc(e.target.value)}
          error={parsed && 'error' in parsed ? parsed.error : undefined}
          action={<LoadTextButton onText={setSrc} accept=".json,application/json,.txt" />}
        />
      </Panel>
      {parsed && 'data' in parsed && (
        <Panel
          title="Árbol"
          actions={
            <>
              <div className="relative w-56">
                <Search
                  className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4"
                  aria-hidden
                />
                <InputField
                  label="Buscar en el JSON"
                  srOnlyLabel
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar claves o valores…"
                  className="[&_input]:pl-9"
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpandAll((n) => Math.abs(n) + 1)}
              >
                Expandir todo
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpandAll((n) => -(Math.abs(n) + 1))}
              >
                Contraer
              </Button>
            </>
          }
        >
          <ul className="max-h-[60vh] overflow-auto font-mono text-[13px]" data-testid="json-tree">
            <Node
              name=""
              value={parsed.data}
              path={[]}
              depth={0}
              query={normalize(query)}
              expandAll={expandAll}
            />
          </ul>
          <p className="text-muted-foreground text-xs">
            Pulsa una clave para copiar su ruta (p. ej. <code>$.alumnos[0].nombre</code>).
          </p>
        </Panel>
      )}
    </ToolStack>
  )
}
