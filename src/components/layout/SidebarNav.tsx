import { Clock, Home, LayoutGrid, Settings, ShieldCheck, Star } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router'
import { categories } from '@/catalog/categories'
import { countToolsByCategory } from '@/catalog/registry'
import { useFavorites } from '@/features/favorites/store'
import { useHistory } from '@/features/history/store'
import { cn } from '@/lib/utils'

interface NavItemProps {
  to: string
  icon: LucideIcon
  label: string
  count?: number
  end?: boolean
  onNavigate?: () => void
}

function NavItem({ to, icon: Icon, label, count, end, onNavigate }: NavItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium transition-colors',
          isActive
            ? 'bg-primary-soft text-primary-soft-foreground'
            : 'text-muted-foreground hover:bg-surface-2 hover:text-foreground',
        )
      }
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      <span className="flex-1 truncate">{label}</span>
      {count !== undefined && count > 0 && (
        <span className="text-[11px] tabular-nums">
          {count}
          <span className="sr-only"> herramientas</span>
        </span>
      )}
    </NavLink>
  )
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const favorites = useFavorites((s) => s.ids.length)
  const recent = useHistory((s) => s.entries.length)
  return (
    <nav aria-label="Principal" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 pb-4">
      <div className="space-y-0.5">
        <NavItem to="/" end icon={Home} label="Inicio" onNavigate={onNavigate} />
        <NavItem
          to="/tools"
          end
          icon={LayoutGrid}
          label="Todas las herramientas"
          onNavigate={onNavigate}
        />
        <NavItem
          to="/favorites"
          icon={Star}
          label="Favoritos"
          count={favorites}
          onNavigate={onNavigate}
        />
        <NavItem
          to="/recent"
          icon={Clock}
          label="Recientes"
          count={recent}
          onNavigate={onNavigate}
        />
      </div>
      <div className="space-y-0.5">
        <p className="text-muted-foreground px-2.5 pb-1.5 text-[11px] font-semibold tracking-wider uppercase">
          Categorías
        </p>
        {categories.map((c) => (
          <NavItem
            key={c.id}
            to={`/category/${c.slug}`}
            icon={c.icon}
            label={c.name}
            count={countToolsByCategory(c.id)}
            onNavigate={onNavigate}
          />
        ))}
      </div>
      <div className="border-border mt-auto space-y-0.5 border-t pt-4">
        <NavItem to="/settings" icon={Settings} label="Ajustes" onNavigate={onNavigate} />
        <NavItem to="/privacy" icon={ShieldCheck} label="Privacidad" onNavigate={onNavigate} />
      </div>
    </nav>
  )
}
