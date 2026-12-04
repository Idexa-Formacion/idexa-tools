import { ChevronRight, Clock3, Cpu, LayoutGrid } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { getCategory } from '@/catalog/categories'
import { getRelatedTools, getToolBySlug, isRunnable, resolveAlias } from '@/catalog/registry'
import type { Format, ToolMeta } from '@/catalog/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { FavoriteButton } from '@/components/tools/FavoriteButton'
import { StatusBadge } from '@/components/tools/StatusBadge'
import { ToolCard, ToolGrid } from '@/components/tools/ToolCard'
import { ToolIcon } from '@/components/tools/ToolIcon'
import { ToolRunner } from '@/components/tools/ToolRunner'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Section } from '@/components/ui/section'
import { useDocumentMeta } from '@/lib/useDocumentMeta'
import { cn } from '@/lib/utils'
import NotFoundPage from './NotFoundPage'

const FORMAT_LABEL: Partial<Record<Format, string>> = { text: 'Texto', '*': 'Cualquier archivo' }

function formatList(list: Format[], kind: 'in' | 'out'): string {
  const items = list.filter((f) => f !== 'none').map((f) => FORMAT_LABEL[f] ?? f.toUpperCase())
  if (list.includes('none'))
    items.push(kind === 'in' ? 'Sin archivo (se configura en pantalla)' : 'Resultado en pantalla')
  return items.join(', ')
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:gap-4">
      <dt className="text-muted-foreground w-32 shrink-0 text-xs font-medium">{label}</dt>
      <dd className="text-foreground text-sm">{children}</dd>
    </div>
  )
}

function ToolInfo({ tool, wide = false }: { tool: ToolMeta; wide?: boolean }) {
  return (
    <aside
      aria-labelledby="tool-info-title"
      className="border-border bg-surface rounded-lg border p-5 shadow-xs"
    >
      <h2 id="tool-info-title" className="text-foreground text-sm font-semibold">
        Ficha técnica
      </h2>
      <dl
        className={cn(
          'divide-border mt-2 divide-y',
          wide &&
            'md:[&>div]:border-border md:grid md:grid-cols-2 md:gap-x-10 md:divide-y-0 md:[&>div]:border-b',
        )}
      >
        <InfoRow label="Entrada">{formatList(tool.inputs, 'in')}</InfoRow>
        <InfoRow label="Salida">{formatList(tool.outputs, 'out')}</InfoRow>
        <InfoRow label="Procesamiento">
          {tool.local
            ? 'En tu navegador. Nada se envía a ningún servidor.'
            : 'Requiere un servicio externo (se pedirá consentimiento).'}
        </InfoRow>
        {tool.dependencies && tool.dependencies.length > 0 && (
          <InfoRow label={isRunnable(tool) ? 'Tecnología' : 'Tecnología prevista'}>
            {tool.dependencies.join(', ')}
          </InfoRow>
        )}
        {tool.browserSupport && <InfoRow label="Compatibilidad">{tool.browserSupport}</InfoRow>}
        {tool.alsoIn && tool.alsoIn.length > 0 && (
          <InfoRow label="También en">
            {tool.alsoIn.map((c, i) => (
              <span key={c}>
                {i > 0 && ', '}
                <Link
                  to={`/category/${getCategory(c).slug}`}
                  className="text-primary hover:underline"
                >
                  {getCategory(c).name}
                </Link>
              </span>
            ))}
          </InfoRow>
        )}
      </dl>
    </aside>
  )
}

function PlannedNotice({ tool }: { tool: ToolMeta }) {
  return (
    <div className="border-border-strong bg-surface flex flex-col items-start gap-4 rounded-lg border border-dashed p-6 sm:p-8">
      <span className="bg-surface-2 text-muted-foreground flex size-10 items-center justify-center rounded-full">
        <Clock3 className="size-5" aria-hidden />
      </span>
      <div className="space-y-1.5">
        <h2 className="text-foreground text-base font-semibold">
          Esta herramienta todavía no está disponible
        </h2>
        <p className="text-muted-foreground max-w-xl text-sm">
          Forma parte del catálogo planificado (fase {tool.phase} del roadmap). No la mostraremos
          como disponible hasta que funcione de verdad y supere sus pruebas. Puedes marcarla como
          favorita para encontrarla fácilmente cuando se active.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <FavoriteButton tool={tool} withLabel />
        <Link to="/tools?estado=available" className={buttonVariants({ variant: 'ghost' })}>
          <LayoutGrid aria-hidden />
          Ver herramientas disponibles
        </Link>
      </div>
    </div>
  )
}

export default function ToolPage() {
  const { slug = '' } = useParams()
  const tool = getToolBySlug(slug)
  const canonicalSlug = tool ? undefined : resolveAlias(slug)
  useDocumentMeta({
    title: tool?.name ?? 'Herramienta no encontrada',
    description: tool
      ? `${tool.description} Online y gratis, procesado en tu navegador.`
      : undefined,
    path: `/tools/${tool?.slug ?? slug}`,
    noindex: !tool || !isRunnable(tool),
  })

  if (canonicalSlug) return <Navigate to={`/tools/${canonicalSlug}`} replace />
  if (!tool) return <NotFoundPage embedded />

  const category = getCategory(tool.category)
  const runnable = isRunnable(tool)
  const related = getRelatedTools(tool)

  return (
    <div className="space-y-8">
      <nav aria-label="Ruta de navegación">
        <ol className="text-muted-foreground flex flex-wrap items-center gap-1 text-sm">
          <li>
            <Link to="/" className="hover:text-foreground">
              Inicio
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li>
            <Link to={`/category/${category.slug}`} className="hover:text-foreground">
              {category.name}
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li aria-current="page" className="text-foreground">
            {tool.name}
          </li>
        </ol>
      </nav>

      <PageHeader
        icon={<ToolIcon tool={tool} size="lg" />}
        title={tool.name}
        description={tool.description}
        eyebrow={
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusBadge status={tool.status} />
            {tool.local && (
              <Badge variant="neutral">
                <Cpu aria-hidden />
                Procesamiento local
              </Badge>
            )}
          </div>
        }
        actions={runnable ? <FavoriteButton tool={tool} withLabel /> : undefined}
      />

      {runnable ? (
        <div className="space-y-6">
          <div className="min-w-0">
            <ToolRunner key={tool.id} tool={tool} />
          </div>
          <ToolInfo tool={tool} wide />
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <PlannedNotice tool={tool} />
          </div>
          <ToolInfo tool={tool} />
        </div>
      )}

      {related.length > 0 && (
        <Section id="relacionadas" title={`Más herramientas de ${category.name}`}>
          <ToolGrid>
            {related.map((t) => (
              <ToolCard key={t.id} tool={t} />
            ))}
          </ToolGrid>
        </Section>
      )}
    </div>
  )
}
