import { ArrowRight, Cpu, EyeOff, LayoutGrid, Lock, Search, Star, UserX } from 'lucide-react'
import { Link } from 'react-router'
import { categories } from '@/catalog/categories'
import { catalogStats, getFeaturedTools, getRunnableTools, getToolById } from '@/catalog/registry'
import type { ToolMeta } from '@/catalog/types'
import { UniversalDrop } from '@/components/drop/UniversalDrop'
import { CategoryCard } from '@/components/tools/CategoryCard'
import { ToolCard, ToolGrid } from '@/components/tools/ToolCard'
import { Button, buttonVariants } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { Section } from '@/components/ui/section'
import { site } from '@/config/site'
import { useFavorites } from '@/features/favorites/store'
import { getMostUsed, useHistory } from '@/features/history/store'
import { useUi } from '@/features/ui/store'
import { formatRelativeTime } from '@/lib/format'
import { isApplePlatform } from '@/lib/platform'
import { useDocumentMeta } from '@/lib/useDocumentMeta'

const allLink = (to: string, label = 'Ver todo') => (
  <Link
    to={to}
    className="text-primary inline-flex shrink-0 items-center gap-1 text-sm font-medium whitespace-nowrap hover:underline"
  >
    {label}
    <ArrowRight className="size-3.5" aria-hidden />
  </Link>
)

const PRIVACY_POINTS = [
  {
    icon: Cpu,
    title: 'Procesamiento local',
    text: 'Las herramientas trabajan con las APIs de tu navegador.',
  },
  {
    icon: EyeOff,
    title: 'Sin subidas',
    text: 'Tus archivos no se envían a ningún servidor de Idexatools.',
  },
  {
    icon: UserX,
    title: 'Sin cuenta',
    text: 'No hace falta registrarse para usar ninguna herramienta.',
  },
  {
    icon: Lock,
    title: 'Historial mínimo',
    text: 'Solo guardamos qué herramienta usaste y cuándo, en tu dispositivo.',
  },
]

export default function Dashboard() {
  useDocumentMeta({ path: '/' })
  const setSearchOpen = useUi((s) => s.setSearchOpen)
  const favoriteIds = useFavorites((s) => s.ids)
  const history = useHistory((s) => s.entries)

  const favorites = favoriteIds.map(getToolById).filter((t): t is ToolMeta => !!t)
  const recent = history
    .map((h) => ({ tool: getToolById(h.toolId), usedAt: h.usedAt }))
    .filter((r): r is { tool: ToolMeta; usedAt: number } => !!r.tool)
  const mostUsed = getMostUsed(history)
    .map((h) => ({ tool: getToolById(h.toolId), count: h.count }))
    .filter((r): r is { tool: ToolMeta; count: number } => !!r.tool)
  const featured = getFeaturedTools()
  const runnable = getRunnableTools()

  return (
    <div className="space-y-12">
      <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div className="space-y-6">
          <div className="border-border bg-surface text-muted-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium shadow-xs">
            <span className="bg-accent size-1.5 rounded-full" aria-hidden />
            {site.signature}
          </div>
          <div className="space-y-3">
            <h1 className="text-foreground text-3xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-4xl xl:text-[44px]">
              Herramientas online útiles, rápidas y <span className="text-primary">privadas</span>.
            </h1>
            <p className="text-muted-foreground max-w-xl text-base text-pretty sm:text-lg">
              Todo desde tu navegador. Imágenes, PDF, datos, texto y desarrollo, sin instalar nada y
              sin subir tus archivos.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/tools" className={buttonVariants({ size: 'lg' })}>
              <LayoutGrid aria-hidden />
              Explorar catálogo
            </Link>
            <Button variant="secondary" size="lg" onClick={() => setSearchOpen(true)}>
              <Search aria-hidden />
              Buscar
              <span className="ml-1 hidden items-center gap-1 sm:flex" aria-hidden>
                <Kbd>{isApplePlatform() ? '⌘' : 'Ctrl'}</Kbd>
                <Kbd>K</Kbd>
              </span>
            </Button>
          </div>
          <dl className="border-border grid max-w-md grid-cols-3 gap-4 border-t pt-5">
            {[
              { label: 'en catálogo', value: catalogStats.total },
              {
                label: catalogStats.runnable === 1 ? 'disponible' : 'disponibles',
                value: catalogStats.runnable,
              },
              { label: 'categorías', value: catalogStats.categories },
            ].map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="text-muted-foreground text-xs">{s.label}</dt>
                <dd className="text-foreground text-2xl font-semibold tracking-tight tabular-nums">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <UniversalDrop />
      </div>

      {favorites.length > 0 ? (
        <Section id="favoritos" title="Tus favoritos" action={allLink('/favorites')}>
          <ToolGrid>
            {favorites.slice(0, 4).map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </ToolGrid>
        </Section>
      ) : (
        <div className="border-border-strong text-muted-foreground flex items-center gap-3 rounded-lg border border-dashed px-4 py-3 text-sm">
          <Star className="text-accent size-4 shrink-0" aria-hidden />
          <p>
            Marca con la estrella las herramientas que más uses para tenerlas aquí. Se guardan solo
            en este navegador.
          </p>
        </div>
      )}

      {recent.length > 0 && (
        <Section id="recientes" title="Usadas recientemente" action={allLink('/recent')}>
          <ToolGrid>
            {recent.slice(0, 4).map(({ tool, usedAt }) => (
              <ToolCard key={tool.id} tool={tool} meta={`Usada ${formatRelativeTime(usedAt)}`} />
            ))}
          </ToolGrid>
        </Section>
      )}

      {mostUsed.length > 0 && (
        <Section
          id="mas-usadas"
          title="Tus más usadas"
          description="Calculado con tu historial local, sin telemetría."
        >
          <ToolGrid>
            {mostUsed.slice(0, 4).map(({ tool, count }) => (
              <ToolCard key={tool.id} tool={tool} meta={`${count} usos`} />
            ))}
          </ToolGrid>
        </Section>
      )}

      {runnable.length > 0 && (
        <Section
          id="disponibles"
          title="Disponibles ahora"
          description="Herramientas implementadas y verificadas con pruebas automáticas."
        >
          <ToolGrid>
            {runnable.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </ToolGrid>
        </Section>
      )}

      <Section
        id="destacadas"
        title="Destacadas"
        description="Selección editorial del catálogo. Las marcadas como «Próximamente» están en desarrollo."
        action={allLink('/tools', 'Catálogo completo')}
      >
        <ToolGrid>
          {featured
            .filter((t) => !runnable.includes(t))
            .slice(0, 12)
            .map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
        </ToolGrid>
      </Section>

      <Section id="categorias" title="Explora por categoría">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((c) => (
            <CategoryCard key={c.id} category={c} />
          ))}
        </div>
      </Section>

      <section
        aria-labelledby="privacidad-title"
        className="border-border bg-surface overflow-hidden rounded-xl border shadow-xs"
      >
        <div className="bg-border grid gap-px md:grid-cols-[1fr_2fr]">
          <div className="bg-surface space-y-3 p-6">
            <h2 id="privacidad-title" className="text-foreground text-base font-semibold">
              Privacidad por diseño
            </h2>
            <p className="text-muted-foreground text-sm">
              Idexatools está pensada para que tus datos se queden en tu dispositivo. Te explicamos
              qué se guarda y cuáles son las excepciones técnicas.
            </p>
            {allLink('/privacy', 'Cómo funciona')}
          </div>
          <ul className="bg-border grid gap-px sm:grid-cols-2">
            {PRIVACY_POINTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="bg-surface flex gap-3 p-5">
                <Icon className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
                <div>
                  <p className="text-foreground text-sm font-medium">{title}</p>
                  <p className="text-muted-foreground text-sm">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
