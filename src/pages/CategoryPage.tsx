import { useParams } from 'react-router'
import { categories, getCategoryBySlug } from '@/catalog/categories'
import { getToolsByCategory, isRunnable } from '@/catalog/registry'
import { PageHeader } from '@/components/layout/PageHeader'
import { CategoryCard } from '@/components/tools/CategoryCard'
import { ToolCard, ToolGrid } from '@/components/tools/ToolCard'
import { Section } from '@/components/ui/section'
import { pluralize } from '@/lib/format'
import { toneClasses } from '@/lib/tones'
import { useDocumentMeta } from '@/lib/useDocumentMeta'
import { cn } from '@/lib/utils'
import NotFoundPage from './NotFoundPage'

export default function CategoryPage() {
  const { slug = '' } = useParams()
  const category = getCategoryBySlug(slug)
  useDocumentMeta({
    title: category ? `Herramientas de ${category.name}` : 'Categoría no encontrada',
    description: category?.description,
    path: category ? `/category/${category.slug}` : `/category/${slug}`,
    noindex: !category,
  })
  if (!category) return <NotFoundPage embedded />

  const list = getToolsByCategory(category.id)
  const available = list.filter(isRunnable).length
  const Icon = category.icon

  return (
    <div className="space-y-10">
      <PageHeader
        icon={
          <span
            className={cn(
              'flex size-12 shrink-0 items-center justify-center rounded-xl',
              toneClasses[category.tone],
            )}
          >
            <Icon className="size-6" aria-hidden />
          </span>
        }
        title={category.name}
        description={
          <>
            <p>{category.description}</p>
            <p className="mt-1 text-sm">
              {pluralize(list.length, 'herramienta', 'herramientas')} · {available}{' '}
              {available === 1 ? 'disponible' : 'disponibles'}
            </p>
          </>
        }
      />
      <ToolGrid>
        {list.map((tool) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            meta={tool.category !== category.id ? 'También en otra categoría' : undefined}
          />
        ))}
      </ToolGrid>
      <Section id="otras" title="Otras categorías">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories
            .filter((c) => c.id !== category.id)
            .map((c) => (
              <CategoryCard key={c.id} category={c} />
            ))}
        </div>
      </Section>
    </div>
  )
}
