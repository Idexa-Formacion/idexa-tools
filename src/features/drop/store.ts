import { create } from 'zustand'

/**
 * Traspaso en memoria de archivos desde Universal Drop a una herramienta.
 * Nunca se persiste: si se recarga la página, los archivos desaparecen.
 */
interface HandoffState {
  toolId: string | null
  files: File[]
  handOff: (toolId: string, files: File[]) => void
  take: (toolId: string) => File[]
}

export const useFileHandoff = create<HandoffState>()((setState, getState) => ({
  toolId: null,
  files: [],
  handOff: (toolId, files) => setState({ toolId, files }),
  take: (toolId) => {
    const { toolId: target, files } = getState()
    if (target !== toolId) return []
    setState({ toolId: null, files: [] })
    return files
  },
}))
