import * as Dialog from '@radix-ui/react-dialog'
import { Command } from 'cmdk'
import { ArrowRight, Clock, CornerDownLeft, Search, SearchX, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { categories, getCategory } from '@/catalog/categories'
import { getFeaturedTools, getToolById } from '@/catalog/registry'
import { searchTools } from '@/catalog/search'
import type { ToolMeta } from '@/catalog/types'
import { StatusBadge } from '@/components/tools/StatusBadge'
import { ToolIcon } from '@/components/tools/ToolIcon'
import { Kbd } from '@/components/ui/kbd'
import { useFavorites } from '@/features/favorites/store'
import { useHistory } from '@/features/history/store'
import { useUi } from '@/features/ui/store'
import { normalize } from '@/lib/utils'
import { toneClasses } from '@/lib/tones'

const MAX_RESULTS = 30

function ToolItem({ tool, onSelect }: { tool: ToolMeta; onSelect: (tool: ToolMeta) => void }) {
  return (
    <Command.Item
      value={`tool:${tool.id}`}
      onSelect={() => onSelect(tool)}
      className="group data-[selected=true]:bg-surface-2 flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-sm"
    >
      <ToolIcon tool={tool} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="text-foreground block truncate font-medium">{tool.name}</span>
        <span className="text-muted-foreground block truncate text-xs">
          {getCategory(tool.category).name} · {tool.description}
        </span>
      </span>
      <StatusBadge status={tool.status} className="hidden sm:inline-flex" />
      <CornerDownLeft
        className="text-muted-foreground hidden size-3.5 group-data-[selected=true]:block"
        aria-hidden
      />
    </Command.Item>
  )
}

const groupHeading =
  '[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:uppercase'

export function GlobalSearch() {
  const open = useUi((s) => s.searchOpen)
  const setOpen = useUi((s) => s.setSearchOpen)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const favoriteIds = useFavorites((s) => s.ids)
  const history = useHistory((s) => s.entries)

  const results = useMemo(() => searchTools(query).slice(0, MAX_RESULTS), [query])
  const matchingCategories = useMemo(() => {
    const q = normalize(query)
    if (!q) return []
    return categories.filter((c) => normalize(c.name).includes(q) || c.id.includes(q))
  }, [query])

  const recentTools = history
    .map((h) => getToolById(h.toolId))
    .filter((t): t is ToolMeta => !!t)
    .slice(0, 4)
  const favoriteTools = favoriteIds
    .map((id) => getToolById(id))
    .filter((t): t is ToolMeta => !!t)
    .slice(0, 4)
  const suggestions = getFeaturedTools().slice(0, 6)

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) setQuery('')
  }

  const go = (path: string) => {
    onOpenChange(false)
    navigate(path)
  }
  const selectTool = (tool: ToolMeta) => go(`/tools/${tool.slug}`)
  const hasQuery = query.trim().length > 0

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="data-[state=open]:animate-fade-in fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
        <Dialog.Content
          className="border-border bg-surface data-[state=open]:animate-scale-in fixed top-[8vh] left-1/2 z-50 w-[calc(100vw-1.5rem)] max-w-2xl -translate-x-1/2 overflow-hidden rounded-xl border shadow-lg focus:outline-none sm:top-[12vh]"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">Buscar herramientas</Dialog.Title>
          <Command shouldFilter={false} loop label="Buscador global">
            <div className="border-border flex items-center gap-2 border-b px-4">
              <Search className="text-muted-foreground size-4 shrink-0" aria-hidden />
              <Command.Input
                value={query}
                onValueChange={setQuery}
                placeholder="Busca por nombre, categoría o formato (p. ej. «pdf», «.png», «contraseña»)"
                className="text-foreground placeholder:text-muted-foreground h-14 w-full bg-transparent text-[15px] outline-none"
              />
              <Kbd className="hidden sm:inline-flex">Esc</Kbd>
            </div>
            <Command.List className="max-h-[min(60vh,480px)] overflow-y-auto overscroll-contain p-2">
              {hasQuery && results.length === 0 && matchingCategories.length === 0 && (
                <Command.Empty className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                  <SearchX className="text-muted-foreground size-6" aria-hidden />
                  <p className="text-foreground text-sm font-medium">
                    Sin resultados para «{query.trim()}»
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Prueba con otro término o con una extensión como «csv».
                  </p>
                </Command.Empty>
              )}

              {hasQuery ? (
                <>
                  {matchingCategories.length > 0 && (
                    <Command.Group heading="Categorías" className={groupHeading}>
                      {matchingCategories.map((c) => (
                        <Command.Item
                          key={c.id}
                          value={`category:${c.id}`}
                          onSelect={() => go(`/category/${c.slug}`)}
                          className="data-[selected=true]:bg-surface-2 flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-sm"
                        >
                          <span
                            className={`flex size-8 items-center justify-center rounded-md ${toneClasses[c.tone]}`}
                          >
                            <c.icon className="size-4" aria-hidden />
                          </span>
                          <span className="text-foreground flex-1 font-medium">{c.name}</span>
                          <ArrowRight className="text-muted-foreground size-3.5" aria-hidden />
                        </Command.Item>
                      ))}
                    </Command.Group>
                  )}
                  {results.length > 0 && (
                    <Command.Group
                      heading={`Herramientas · ${results.length}`}
                      className={groupHeading}
                    >
                      {results.map((tool) => (
                        <ToolItem key={tool.id} tool={tool} onSelect={selectTool} />
                      ))}
                    </Command.Group>
                  )}
                </>
              ) : (
                <>
                  {recentTools.length > 0 && (
                    <Command.Group heading="Recientes" className={groupHeading}>
                      {recentTools.map((tool) => (
                        <ToolItem key={tool.id} tool={tool} onSelect={selectTool} />
                      ))}
                    </Command.Group>
                  )}
                  {favoriteTools.length > 0 && (
                    <Command.Group heading="Favoritos" className={groupHeading}>
                      {favoriteTools.map((tool) => (
                        <ToolItem key={tool.id} tool={tool} onSelect={selectTool} />
                      ))}
                    </Command.Group>
                  )}
                  <Command.Group heading="Sugerencias" className={groupHeading}>
                    {suggestions.map((tool) => (
                      <ToolItem key={tool.id} tool={tool} onSelect={selectTool} />
                    ))}
                  </Command.Group>
                  <Command.Group heading="Ir a" className={groupHeading}>
                    {[
                      { label: 'Todas las herramientas', path: '/tools', icon: ArrowRight },
                      { label: 'Favoritos', path: '/favorites', icon: Star },
                      { label: 'Recientes', path: '/recent', icon: Clock },
                    ].map((item) => (
                      <Command.Item
                        key={item.path}
                        value={`nav:${item.path}`}
                        onSelect={() => go(item.path)}
                        className="text-foreground data-[selected=true]:bg-surface-2 flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-sm"
                      >
                        <item.icon className="text-muted-foreground size-4" aria-hidden />
                        {item.label}
                      </Command.Item>
                    ))}
                  </Command.Group>
                </>
              )}
            </Command.List>
            <div className="border-border bg-surface-2/50 text-muted-foreground hidden items-center gap-4 border-t px-4 py-2 text-[11px] sm:flex">
              <span className="flex items-center gap-1">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd> navegar
              </span>
              <span className="flex items-center gap-1">
                <Kbd>↵</Kbd> abrir
              </span>
              <span className="flex items-center gap-1">
                <Kbd>Esc</Kbd> cerrar
              </span>
            </div>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
