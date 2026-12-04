import { useEffect } from 'react'
import { useUi } from '@/features/ui/store'
import { isEditableTarget } from '@/lib/platform'

/**
 * Cmd+K (macOS) / Ctrl+K (Windows/Linux) abre o cierra el buscador global.
 * No se intercepta mientras el usuario escribe en un campo editable, salvo dentro del propio
 * buscador (para poder cerrarlo con el mismo atajo).
 */
export function useSearchShortcut() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== 'k' ||
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey
      )
        return
      const { searchOpen, setSearchOpen } = useUi.getState()
      if (!searchOpen && isEditableTarget(event.target)) return
      event.preventDefault()
      setSearchOpen(!searchOpen)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
