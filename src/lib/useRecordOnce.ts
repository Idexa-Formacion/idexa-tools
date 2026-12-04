import { useEffect, useRef } from 'react'

/**
 * Para herramientas que calculan en vivo: registra el uso en el historial una sola vez
 * por montaje, cuando la herramienta produce un resultado por primera vez.
 */
export function useRecordOnce(onRun: () => void, active: boolean): void {
  const done = useRef(false)
  useEffect(() => {
    if (active && !done.current) {
      done.current = true
      onRun()
    }
  }, [active, onRun])
}
