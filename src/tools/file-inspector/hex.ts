export interface HexRow {
  offset: number
  hex: string[]
  ascii: string
}

export function hexRows(bytes: Uint8Array, baseOffset = 0, width = 16): HexRow[] {
  const rows: HexRow[] = []
  for (let i = 0; i < bytes.length; i += width) {
    const slice = bytes.subarray(i, i + width)
    rows.push({
      offset: baseOffset + i,
      hex: Array.from(slice, (b) => b.toString(16).padStart(2, '0').toUpperCase()),
      ascii: Array.from(slice, (b) => (b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : '·')).join(
        '',
      ),
    })
  }
  return rows
}

export function parseOffset(input: string): number | null {
  const t = input.trim().toLowerCase()
  if (!t) return null
  const n = t.startsWith('0x') ? parseInt(t.slice(2), 16) : Number(t)
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null
}
