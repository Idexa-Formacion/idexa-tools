import { useEffect, useRef, useState } from 'react'
import { runRegex, type RegexResult } from './regex'

export const REGEX_TIMEOUT_MS = 1500

/**
 * Ejecuta la expresión en un Web Worker con tiempo límite. Si una expresión con
 * retroceso catastrófico se bloquea, se termina el worker y la pestaña sigue respondiendo.
 */
export function useRegexWorker(
  pattern: string,
  flags: string,
  text: string,
  replacement: string | undefined,
) {
  const [result, setResult] = useState<RegexResult>({ matches: [], truncated: false })
  const [running, setRunning] = useState(false)
  const workerRef = useRef<Worker | null>(null)

  useEffect(() => {
    const handle = setTimeout(() => {
      if (typeof Worker === 'undefined') {
        // Sin Web Workers (entornos muy antiguos o de prueba): ejecución directa.
        setResult(runRegex(pattern, flags, text, replacement))
        return
      }
      workerRef.current?.terminate()
      const worker = new Worker(new URL('./regex.worker.ts', import.meta.url), { type: 'module' })
      workerRef.current = worker
      setRunning(true)
      const timer = setTimeout(() => {
        worker.terminate()
        setRunning(false)
        setResult({
          matches: [],
          truncated: false,
          error: `La expresión tardó más de ${REGEX_TIMEOUT_MS / 1000} s y se ha detenido (posible retroceso catastrófico).`,
        })
      }, REGEX_TIMEOUT_MS)
      worker.onmessage = (e: MessageEvent<RegexResult>) => {
        clearTimeout(timer)
        setRunning(false)
        setResult(e.data)
        worker.terminate()
      }
      worker.postMessage({ pattern, flags, text, replacement })
    }, 150)
    return () => clearTimeout(handle)
  }, [pattern, flags, text, replacement])

  useEffect(() => () => workerRef.current?.terminate(), [])
  return { result, running }
}
