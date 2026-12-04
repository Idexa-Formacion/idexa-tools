import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import { site } from '@/config/site'
import { LogoMark } from './Logo'

export function Footer() {
  return (
    <footer className="border-border mt-16 border-t">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
        <div className="flex items-center gap-3">
          <LogoMark className="size-7" />
          <div className="text-sm">
            <p className="text-foreground font-medium">{site.signature}</p>
            <p className="text-muted-foreground">Tus archivos se procesan en tu navegador.</p>
          </div>
        </div>
        <nav
          aria-label="Pie de página"
          className="text-muted-foreground flex flex-wrap gap-x-5 gap-y-2 text-sm"
        >
          <Link to="/privacy" className="hover:text-foreground">
            Privacidad
          </Link>
          <Link to="/tools" className="hover:text-foreground">
            Catálogo
          </Link>
          <Link to="/settings" className="hover:text-foreground">
            Ajustes
          </Link>
          <a
            href={site.corporateUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground inline-flex items-center gap-1"
          >
            IDEXA Formación
            <ExternalLink className="size-3" aria-hidden />
            <span className="sr-only">(se abre en una pestaña nueva)</span>
          </a>
        </nav>
      </div>
      <p className="text-muted-foreground px-4 pb-8 text-center text-xs">
        © {new Date().getFullYear()} {site.owner}. Identidad visual provisional.
      </p>
    </footer>
  )
}
