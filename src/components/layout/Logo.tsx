import { useId } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

/** Isotipo provisional de Idexatools (pendiente de validación de marca). */
export function LogoMark({ className }: { className?: string }) {
  // ID único por instancia: si una copia está oculta (display:none), su degradado no se resolvería.
  const gradientId = `idx-logo-${useId().replace(/:/g, '')}`
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A65DB6" />
          <stop offset="1" stopColor="#7A3E89" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill={`url(#${gradientId})`} />
      <circle cx="14" cy="9.5" r="2.6" fill="#fff" />
      <rect x="11.5" y="14" width="5" height="11" rx="2.5" fill="#fff" />
      <path d="M23.5 6.5l1.1 2.4 2.4 1.1-2.4 1.1-1.1 2.4-1.1-2.4-2.4-1.1 2.4-1.1z" fill="#F4B030" />
    </svg>
  )
}

export function Logo({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onNavigate}
      className={cn('flex items-center gap-2.5 rounded-md', className)}
    >
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-foreground text-[15px] font-semibold tracking-tight">
          Idexa<span className="text-primary">tools</span>
        </span>
        <span className="text-muted-foreground mt-0.5 text-[10px] font-medium tracking-wide">
          by IDEXA Formación
        </span>
        <span className="sr-only">, ir al inicio</span>
      </span>
    </Link>
  )
}
