import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { indexedDbStorage } from '@/lib/storage'

interface FavoritesState {
  /** IDs de herramienta en orden de incorporación (más reciente primero). */
  ids: string[]
  hydrated: boolean
  isFavorite: (id: string) => boolean
  toggle: (id: string) => boolean
  remove: (id: string) => void
  clear: () => void
}

export const useFavorites = create<FavoritesState>()(
  persist(
    (setState, getState) => ({
      ids: [],
      hydrated: false,
      isFavorite: (id) => getState().ids.includes(id),
      toggle: (id) => {
        const exists = getState().ids.includes(id)
        setState({ ids: exists ? getState().ids.filter((x) => x !== id) : [id, ...getState().ids] })
        return !exists
      },
      remove: (id) => setState({ ids: getState().ids.filter((x) => x !== id) }),
      clear: () => setState({ ids: [] }),
    }),
    {
      name: 'favorites',
      version: 1,
      storage: createJSONStorage(() => indexedDbStorage),
      partialize: ({ ids }) => ({ ids }),
      onRehydrateStorage: () => () => useFavorites.setState({ hydrated: true }),
    },
  ),
)
