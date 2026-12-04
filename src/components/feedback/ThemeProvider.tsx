import { useEffect, useState, type ReactNode } from 'react'
import { Toaster } from 'sonner'
import { useSettings } from '@/features/settings/store'

function useSystemDark(): boolean {
  const [dark, setDark] = useState(
    () =>
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mq) return
    const onChange = (e: MediaQueryListEvent) => setDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return dark
}

/** Aplica el tema (claro, oscuro o del sistema) y monta el sistema de notificaciones. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSettings((s) => s.theme)
  const systemDark = useSystemDark()
  const dark = theme === 'dark' || (theme === 'system' && systemDark)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return (
    <>
      {children}
      <Toaster
        theme={dark ? 'dark' : 'light'}
        position="bottom-right"
        closeButton
        duration={3000}
        offset={16}
        mobileOffset={{ bottom: 72 }}
        toastOptions={{
          classNames: {
            toast: '!rounded-lg !border-border !bg-surface !text-foreground !shadow-lg',
            description: '!text-muted-foreground',
          },
        }}
      />
    </>
  )
}
