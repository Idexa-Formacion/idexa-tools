import { Search, SearchX, X } from 'lucide-react'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { categories } from '@/catalog/categories'
import { catalogStats, isRunnable, sortByAvailability, tools } from '@/catalog/registry'
import { searchTools } from '@/catalog/search'
import type { CategoryId } from '@/catalog/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { ToolCard, ToolGrid } from '@/components/tools/ToolCard'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { pluralize } from '@/lib/format'
import { useDocumentMeta } from '@/lib/useDocumentMeta'
import { cn } from '@/lib/utils'

type Availability = 'all' | 'available' | 'upcoming'

const chip =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors'
const chipState = (active: boolean) =>
  active
    ? 'border-primary bg-primary-soft text-primary-soft-foreground'
    : 'border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground'

export default function ToolsPage() {
  useDocumentMeta({
    title: 'Todas las herramientas',
    description: `Catálogo de ${catalogStats.total} herramientas online de Idexatools organizadas en ${catalogStats.categories} categorías.`,
    path: '/tools',
  })
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const cat = (params.get('categoria') ?? '') as CategoryId | ''
  const availability = (params.get('estado') ?? 'all') as Availability

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    let list = q.trim() ? searchTools(q) : sortByAvailability(tools)
    if (cat) list = list.filter((t) => t.category === cat || t.alsoIn?.includes(cat))
    if (availability === 'available') list = list.filter(isRunnable)
    if (availability === 'upcoming') list = list.filter((t) => !isRunnable(t))
    return list
  }, [q, cat, availability])

  const hasFilters = Boolean(q || cat || availability !== 'all')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Todas las herramientas"
        description={
          catalogStats.runnable === catalogStats.total
            ? `${pluralize(catalogStats.total, 'herramienta', 'herramientas')} en ${catalogStats.categories} categorías. Todas funcionan en tu navegador, sin subir tus archivos.`
            : `${pluralize(catalogStats.total, 'herramienta', 'herramientas')} en el catálogo, ${catalogStats.runnable} ${catalogStats.runnable === 1 ? 'disponible' : 'disponibles'} ya. El resto está planificado y se irá activando por fases.`
        }
      />

      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden
          />
          <label htmlFor="catalog-filter" className="sr-only">
            Filtrar herramientas
          </label>
          <input
            id="catalog-filter"
            type="search"
            value={q}
            onChange={(e) => update('q', e.target.value)}
            placeholder="Filtrar por nombre, etiqueta o formato…"
            className="border-border bg-surface text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/25 h-10 w-full rounded-md border pr-3 pl-9 text-sm shadow-xs outline-none focus-visible:ring-2"
          />
        </div>
        {catalogStats.runnable < catalogStats.total && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Disponibilidad">
            {(
              [
                ['all', 'Todas'],
                ['available', 'Disponibles'],
                ['upcoming', 'Próximamente'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={availability === value}
                onClick={() => update('estado', value === 'all' ? '' : value)}
                className={cn(chip, chipState(availability === value))}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          <div className="flex gap-2 sm:flex-wrap" role="group" aria-label="Categoría">
            <button
              type="button"
              aria-pressed={!cat}
              onClick={() => update('categoria', '')}
              className={cn(chip, chipState(!cat), 'shrink-0')}
            >
              Todas las categorías
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={cat === c.id}
                onClick={() => update('categoria', cat === c.id ? '' : c.id)}
                className={cn(chip, chipState(cat === c.id), 'shrink-0')}
              >
                <c.icon className="size-3.5" aria-hidden />
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm" aria-live="polite">
          {pluralize(results.length, 'resultado', 'resultados')}
        </p>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => setParams({}, { replace: true })}>
            <X aria-hidden />
            Quitar filtros
          </Button>
        )}
      </div>

      {results.length > 0 ? (
        <ToolGrid>
          {results.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </ToolGrid>
      ) : (
        <EmptyState
          icon={SearchX}
          title="No hay herramientas con estos filtros"
          description="Prueba con otro término o quita algún filtro."
          action={
            <Button variant="secondary" size="sm" onClick={() => setParams({}, { replace: true })}>
              Quitar filtros
            </Button>
          }
        />
      )}
    </div>
  )
}
