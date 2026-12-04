import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type ThemePreference = 'light' | 'dark' | 'system'

interface SettingsState {
  theme: ThemePreference
  /** Registrar el uso de herramientas en el historial local. */
  historyEnabled: boolean
  setTheme: (theme: ThemePreference) => void
  setHistoryEnabled: (enabled: boolean) => void
}

/**
 * Preferencias en localStorage (síncrono) para poder aplicar el tema antes del primer pintado
 * (ver script en index.html, que lee la misma clave).
 */
export const useSettings = create<SettingsState>()(
  persist(
    (setState) => ({
      theme: 'system',
      historyEnabled: true,
      setTheme: (theme) => setState({ theme }),
      setHistoryEnabled: (historyEnabled) => setState({ historyEnabled }),
    }),
    {
      name: 'idexatools:settings',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ theme, historyEnabled }) => ({ theme, historyEnabled }),
    },
  ),
)
