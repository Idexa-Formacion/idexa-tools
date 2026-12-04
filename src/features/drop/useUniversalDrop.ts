import { useCallback, useState } from 'react'
import { DEFAULT_MAX_FILE_SIZE } from '@/config/site'
import { detectFile, type DetectionResult } from '@/features/files/detect'
import { formatBytes } from '@/lib/format'

export const MAX_DROP_FILES = 20

export interface DroppedFile {
  id: string
  file: File
  detection: DetectionResult
}

export type DropStatus = 'idle' | 'analyzing' | 'ready' | 'error'

let counter = 0

/** Lógica de Universal Drop: valida límites y detecta el tipo real de cada archivo. */
export function useUniversalDrop() {
  const [items, setItems] = useState<DroppedFile[]>([])
  const [status, setStatus] = useState<DropStatus>('idle')
  const [rejected, setRejected] = useState<string[]>([])

  const addFiles = useCallback(async (files: File[]) => {
    const problems: string[] = []
    let accepted = files
    if (accepted.length > MAX_DROP_FILES) {
      problems.push(`Solo se analizan los primeros ${MAX_DROP_FILES} archivos.`)
      accepted = accepted.slice(0, MAX_DROP_FILES)
    }
    const tooLarge = accepted.filter((f) => f.size > DEFAULT_MAX_FILE_SIZE)
    if (tooLarge.length > 0) {
      problems.push(
        `${tooLarge.length === 1 ? 'Un archivo supera' : `${tooLarge.length} archivos superan`} el límite de ${formatBytes(DEFAULT_MAX_FILE_SIZE)}.`,
      )
      accepted = accepted.filter((f) => f.size <= DEFAULT_MAX_FILE_SIZE)
    }
    setRejected(problems)
    if (accepted.length === 0) {
      setStatus(problems.length ? 'error' : 'idle')
      setItems([])
      return
    }
    setStatus('analyzing')
    try {
      const detected = await Promise.all(
        accepted.map(async (file) => ({
          id: `f${++counter}`,
          file,
          detection: await detectFile(file),
        })),
      )
      setItems(detected)
      setStatus('ready')
    } catch (error) {
      setRejected([
        ...problems,
        error instanceof Error ? error.message : 'No se pudieron leer los archivos.',
      ])
      setItems([])
      setStatus('error')
    }
  }, [])

  const reset = useCallback(() => {
    setItems([])
    setRejected([])
    setStatus('idle')
  }, [])

  return { items, status, rejected, addFiles, reset }
}
