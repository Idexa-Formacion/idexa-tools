import type { ParsedFrame } from 'gifuct-js'

/** Compone los parches de un GIF en fotogramas completos RGBA respetando el modo de borrado. */
export function composeGifFrames(
  frames: ParsedFrame[],
  width: number,
  height: number,
): { rgba: Uint8ClampedArray; delay: number }[] {
  const canvas = new Uint8ClampedArray(width * height * 4)
  const out: { rgba: Uint8ClampedArray; delay: number }[] = []
  for (const f of frames) {
    const before = f.disposalType === 3 ? canvas.slice() : null
    const { top, left, width: fw, height: fh } = f.dims
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const src = (y * fw + x) * 4
        if ((f.patch[src + 3] ?? 0) === 0) continue
        const cx = left + x
        const cy = top + y
        if (cx >= width || cy >= height) continue
        const dst = (cy * width + cx) * 4
        canvas[dst] = f.patch[src] ?? 0
        canvas[dst + 1] = f.patch[src + 1] ?? 0
        canvas[dst + 2] = f.patch[src + 2] ?? 0
        canvas[dst + 3] = f.patch[src + 3] ?? 0
      }
    }
    out.push({ rgba: canvas.slice(), delay: f.delay || 100 })
    if (f.disposalType === 2) {
      for (let y = 0; y < fh; y++)
        for (let x = 0; x < fw; x++) {
          const cx = left + x
          const cy = top + y
          if (cx < width && cy < height)
            canvas.fill(0, (cy * width + cx) * 4, (cy * width + cx) * 4 + 4)
        }
    } else if (before) canvas.set(before)
  }
  return out
}
