import { Monitor, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useSettings, type ThemePreference } from '@/features/settings/store'

const next: Record<ThemePreference, ThemePreference> = {
  light: 'dark',
  dark: 'system',
  system: 'light',
}
const labels: Record<ThemePreference, string> = {
  light: 'claro',
  dark: 'oscuro',
  system: 'del sistema',
}
const icons = { light: Sun, dark: Moon, system: Monitor }

export function ThemeToggle() {
  const theme = useSettings((s) => s.theme)
  const setTheme = useSettings((s) => s.setTheme)
  const Icon = icons[theme]
  const label = `Tema ${labels[theme]}. Cambiar a tema ${labels[next[theme]]}`
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(next[theme])}
      aria-label={label}
      title={label}
    >
      <Icon aria-hidden />
    </Button>
  )
}
