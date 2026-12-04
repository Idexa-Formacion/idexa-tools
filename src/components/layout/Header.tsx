import { Menu, Search, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import { useUi } from '@/features/ui/store'
import { isApplePlatform } from '@/lib/platform'
import { LogoMark } from './Logo'
import { ThemeToggle } from './ThemeToggle'

export function Header() {
  const setSearchOpen = useUi((s) => s.setSearchOpen)
  const setMobileNavOpen = useUi((s) => s.setMobileNavOpen)
  const mod = isApplePlatform() ? '⌘' : 'Ctrl'

  return (
    <header className="border-border bg-background/85 sticky top-0 z-30 flex h-16 items-center gap-2 border-b px-4 backdrop-blur-md sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Abrir menú"
        onClick={() => setMobileNavOpen(true)}
      >
        <Menu aria-hidden />
      </Button>
      <Link to="/" className="rounded-md lg:hidden" aria-label="Idexatools, ir al inicio">
        <LogoMark className="size-7" />
      </Link>

      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className="border-border bg-surface text-muted-foreground hover:border-border-strong ml-1 flex h-9 w-full max-w-md min-w-0 cursor-pointer items-center gap-2 rounded-md border px-3 text-left text-sm shadow-xs transition-colors lg:ml-0"
        aria-keyshortcuts={isApplePlatform() ? 'Meta+K' : 'Control+K'}
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 truncate">Buscar herramientas, formatos…</span>
        <span className="hidden items-center gap-1 sm:flex" aria-hidden>
          <Kbd>{mod}</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <div className="ml-auto flex items-center gap-1">
        <Link
          to="/privacy"
          className="border-border bg-surface text-muted-foreground hover:text-foreground hidden h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors md:flex"
          title="Procesamiento local en tu navegador"
        >
          <span className="relative flex size-2">
            <span className="bg-success absolute inline-flex size-full rounded-full opacity-40" />
            <span className="bg-success relative inline-flex size-2 rounded-full" />
          </span>
          <ShieldCheck className="size-3.5" aria-hidden />
          Local
        </Link>
        <ThemeToggle />
      </div>
    </header>
  )
}
