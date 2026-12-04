import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { indexedDbStorage } from '@/lib/storage'
import { useSettings } from '@/features/settings/store'

/**
 * Entrada de historial. Por diseño (instruction.md §8 y §10) solo se guarda la herramienta
 * y la fecha: nunca contenido ni nombres de archivo.
 */
export interface HistoryEntry {
  toolId: string
  usedAt: number
  count: number
}

export const HISTORY_LIMIT = 50

interface HistoryState {
  entries: HistoryEntry[]
  hydrated: boolean
  record: (toolId: string, now?: number) => void
  remove: (toolId: string) => void
  clear: () => void
}

export const useHistory = create<HistoryState>()(
  persist(
    (setState, getState) => ({
      entries: [],
      hydrated: false,
      record: (toolId, now = Date.now()) => {
        if (!useSettings.getState().historyEnabled) return
        const previous = getState().entries.find((e) => e.toolId === toolId)
        const entry: HistoryEntry = { toolId, usedAt: now, count: (previous?.count ?? 0) + 1 }
        setState({
          entries: [entry, ...getState().entries.filter((e) => e.toolId !== toolId)].slice(
            0,
            HISTORY_LIMIT,
          ),
        })
      },
      remove: (toolId) =>
        setState({ entries: getState().entries.filter((e) => e.toolId !== toolId) }),
      clear: () => setState({ entries: [] }),
    }),
    {
      name: 'history',
      version: 1,
      storage: createJSONStorage(() => indexedDbStorage),
      partialize: ({ entries }) => ({ entries }),
      onRehydrateStorage: () => () => useHistory.setState({ hydrated: true }),
    },
  ),
)

/** Herramientas más utilizadas según el historial local (no hay telemetría). */
export function getMostUsed(entries: readonly HistoryEntry[], limit = 6): HistoryEntry[] {
  return [...entries]
    .filter((e) => e.count > 1)
    .sort((a, b) => b.count - a.count || b.usedAt - a.usedAt)
    .slice(0, limit)
}
