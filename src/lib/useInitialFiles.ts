import { useEffect, useRef } from 'react'

/** Procesa una sola vez los archivos recibidos desde Universal Drop (el usuario eligió esta herramienta). */
export function useInitialFiles(
  initialFiles: File[],
  handler: (files: File[]) => void | Promise<void>,
): void {
  const done = useRef(false)
  useEffect(() => {
    if (done.current || initialFiles.length === 0) return
    done.current = true
    void handler(initialFiles)
  }, [initialFiles, handler])
}
