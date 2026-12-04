import { useEffect, useState } from 'react'
import type { OutputType } from './image-pipeline'
import { canEncode } from './image'

/** Formatos que el navegador puede codificar (AVIF y WEBP dependen del navegador). */
export function useEncodeSupport(types: OutputType[]): Partial<Record<OutputType, boolean>> {
  const [support, setSupport] = useState<Partial<Record<OutputType, boolean>>>({})
  const key = types.join(',')
  useEffect(() => {
    let cancelled = false
    void Promise.all(
      key.split(',').map(async (t) => [t, await canEncode(t as OutputType)] as const),
    ).then((entries) => {
      if (!cancelled) setSupport(Object.fromEntries(entries))
    })
    return () => {
      cancelled = true
    }
  }, [key])
  return support
}
