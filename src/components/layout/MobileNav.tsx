import { Clock, Home, LayoutGrid, Search, Star } from 'lucide-react'
import { NavLink } from 'react-router'
import { useUi } from '@/features/ui/store'
import { cn } from '@/lib/utils'

const itemClass = (active: boolean) =>
  cn(
    'flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors',
    active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
  )

/** Barra inferior en móvil (< md). */
export function MobileNav() {
  const setSearchOpen = useUi((s) => s.setSearchOpen)
  return (
    <nav
      aria-label="Navegación móvil"
      className="border-border bg-surface/95 fixed inset-x-0 bottom-0 z-30 flex border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <NavLink to="/" end className={({ isActive }) => itemClass(isActive)}>
        <Home className="size-5" aria-hidden />
        Inicio
      </NavLink>
      <NavLink to="/tools" className={({ isActive }) => itemClass(isActive)}>
        <LayoutGrid className="size-5" aria-hidden />
        Explorar
      </NavLink>
      <button type="button" onClick={() => setSearchOpen(true)} className={itemClass(false)}>
        <Search className="size-5" aria-hidden />
        Buscar
      </button>
      <NavLink to="/favorites" className={({ isActive }) => itemClass(isActive)}>
        <Star className="size-5" aria-hidden />
        Favoritos
      </NavLink>
      <NavLink to="/recent" className={({ isActive }) => itemClass(isActive)}>
        <Clock className="size-5" aria-hidden />
        Recientes
      </NavLink>
    </nav>
  )
}
