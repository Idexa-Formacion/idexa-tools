import { Monitor, Moon, Sun, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useFavorites } from '@/features/favorites/store'
import { useHistory } from '@/features/history/store'
import { useSettings, type ThemePreference } from '@/features/settings/store'
import { pluralize } from '@/lib/format'
import { useDocumentMeta } from '@/lib/useDocumentMeta'
import { cn } from '@/lib/utils'

function Card({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="border-border bg-surface rounded-lg border shadow-xs">
      <div className="border-border border-b px-5 py-4">
        <h2 className="text-foreground text-sm font-semibold">{title}</h2>
        {description && <p className="text-muted-foreground mt-0.5 text-sm">{description}</p>}
      </div>
      <div className="divide-border divide-y">{children}</div>
    </section>
  )
}

function Row({
  label,
  description,
  control,
  id,
}: {
  label: string
  description?: ReactNode
  control: ReactNode
  id: string
}) {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-0.5">
        <p id={`${id}-label`} className="text-foreground text-sm font-medium">
          {label}
        </p>
        {description && (
          <p id={`${id}-desc`} className="text-muted-foreground text-sm">
            {description}
          </p>
        )}
      </div>
      {control}
    </div>
  )
}

const THEMES: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Oscuro', icon: Moon },
  { value: 'system', label: 'Sistema', icon: Monitor },
]

export default function SettingsPage() {
  useDocumentMeta({ title: 'Ajustes', path: '/settings', noindex: true })
  const { theme, setTheme, historyEnabled, setHistoryEnabled } = useSettings()
  const favoritesCount = useFavorites((s) => s.ids.length)
  const historyCount = useHistory((s) => s.entries.length)

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Ajustes"
        description="Preferencias guardadas únicamente en este navegador."
      />

      <Card title="Apariencia">
        <Row
          id="theme"
          label="Tema"
          description="Elige el modo de color o sigue la configuración del sistema."
          control={
            <div
              role="radiogroup"
              aria-labelledby="theme-label"
              className="border-border bg-surface-2 inline-flex rounded-md border p-0.5"
            >
              {THEMES.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={theme === value}
                  onClick={() => setTheme(value)}
                  className={cn(
                    'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[5px] px-3 text-[13px] font-medium transition-colors',
                    theme === value
                      ? 'bg-surface text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className="size-3.5" aria-hidden />
                  {label}
                </button>
              ))}
            </div>
          }
        />
      </Card>

      <Card title="Privacidad y datos locales" description="Nada de esto sale de tu dispositivo.">
        <Row
          id="history"
          label="Guardar historial de uso"
          description="Registra qué herramienta usaste y cuándo. Nunca el contenido ni los nombres de archivo."
          control={
            <Switch
              checked={historyEnabled}
              onCheckedChange={(v) => {
                setHistoryEnabled(v)
                toast.success(v ? 'Historial activado' : 'Historial desactivado')
              }}
              aria-labelledby="history-label"
              aria-describedby="history-desc"
            />
          }
        />
        <Row
          id="clear-history"
          label="Borrar historial"
          description={pluralize(historyCount, 'entrada guardada', 'entradas guardadas')}
          control={
            <Button
              variant="destructive"
              size="sm"
              disabled={historyCount === 0}
              onClick={() => {
                useHistory.getState().clear()
                toast.success('Historial borrado')
              }}
            >
              <Trash2 aria-hidden />
              Borrar
            </Button>
          }
        />
        <Row
          id="clear-favorites"
          label="Borrar favoritos"
          description={pluralize(favoritesCount, 'herramienta marcada', 'herramientas marcadas')}
          control={
            <Button
              variant="destructive"
              size="sm"
              disabled={favoritesCount === 0}
              onClick={() => {
                useFavorites.getState().clear()
                toast.success('Favoritos borrados')
              }}
            >
              <Trash2 aria-hidden />
              Borrar
            </Button>
          }
        />
      </Card>

      <Card title="Idioma">
        <Row
          id="language"
          label="Idioma de la interfaz"
          description="Español. Otros idiomas están previstos en la fase de internacionalización."
          control={<span className="text-foreground text-sm font-medium">Español</span>}
        />
      </Card>
    </div>
  )
}
