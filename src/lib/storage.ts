import { createStore, del, get, set, type UseStore } from 'idb-keyval'
import type { StateStorage } from 'zustand/middleware'

let store: UseStore | null = null

function getStore(): UseStore | null {
  if (typeof indexedDB === 'undefined') return null
  store ??= createStore('idexatools', 'state')
  return store
}

/**
 * Almacenamiento IndexedDB para zustand/persist.
 * Si IndexedDB no está disponible (modo privado restrictivo), los datos viven solo en memoria.
 */
export const indexedDbStorage: StateStorage = {
  getItem: async (name) => {
    const s = getStore()
    if (!s) return null
    try {
      return (await get<string>(name, s)) ?? null
    } catch {
      return null
    }
  },
  setItem: async (name, value) => {
    const s = getStore()
    if (!s) return
    try {
      await set(name, value, s)
    } catch {
      /* cuota o modo privado: se mantiene en memoria */
    }
  },
  removeItem: async (name) => {
    const s = getStore()
    if (!s) return
    try {
      await del(name, s)
    } catch {
      /* noop */
    }
  },
}
