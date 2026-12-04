import { useEffect, useRef } from 'react'
import { toast } from 'sonner'

export const MAX_TEXT_FILE = 20 * 1024 * 1024

export async function readTextFile(file: File): Promise<string> {
  if (file.size > MAX_TEXT_FILE)
    throw new Error('El archivo supera los 20 MB admitidos para texto.')
  return file.text()
}

/** Carga como texto el primer archivo recibido desde Universal Drop. */
export function useInitialText(initialFiles: File[], onText: (text: string) => void) {
  const done = useRef(false)
  useEffect(() => {
    const file = initialFiles[0]
    if (!file || done.current) return
    done.current = true
    readTextFile(file)
      .then(onText)
      .catch((e: unknown) =>
        toast.error(e instanceof Error ? e.message : 'No se pudo leer el archivo'),
      )
  }, [initialFiles, onText])
}
