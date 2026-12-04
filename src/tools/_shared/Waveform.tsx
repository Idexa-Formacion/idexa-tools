import { useEffect, useRef } from 'react'
import { computePeaks } from './audio'

interface Props {
  buffer: AudioBuffer
  /** Selección en segundos que se resalta. */
  selection?: { start: number; end: number }
  height?: number
}

/** Forma de onda (primer canal) con selección opcional. */
export function Waveform({ buffer, selection, height = 120 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const width = canvas.clientWidth || 800
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    const styles = getComputedStyle(document.documentElement)
    const primary = styles.getPropertyValue('--primary').trim() || '#8a449a'
    const muted = styles.getPropertyValue('--border-strong').trim() || '#d6d0de'
    const { min, max } = computePeaks(buffer.getChannelData(0), Math.floor(width))
    const mid = height / 2
    const sx = selection ? (selection.start / buffer.duration) * width : 0
    const ex = selection ? (selection.end / buffer.duration) * width : width
    if (selection) {
      ctx.fillStyle = `${primary}22`
      ctx.fillRect(sx, 0, ex - sx, height)
    }
    for (let x = 0; x < width; x++) {
      ctx.fillStyle = !selection || (x >= sx && x <= ex) ? primary : muted
      const top = mid - (max[x] ?? 0) * mid
      const bottom = mid - (min[x] ?? 0) * mid
      ctx.fillRect(x, top, 1, Math.max(1, bottom - top))
    }
  }, [buffer, selection, height])
  return (
    <canvas
      ref={ref}
      className="bg-surface-2/50 w-full rounded-md"
      style={{ height }}
      role="img"
      aria-label="Forma de onda del audio"
      data-testid="waveform"
    />
  )
}
