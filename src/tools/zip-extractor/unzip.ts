import { unzip } from 'fflate'

export const MAX_UNZIPPED = 1024 * 1024 * 1024

export interface ZipEntryInfo {
  name: string
  size: number
  compressed: number
  directory: boolean
  encrypted: boolean
}

const u16 = (b: Uint8Array, i: number) => (b[i] ?? 0) | ((b[i + 1] ?? 0) << 8)
const u32 = (b: Uint8Array, i: number) =>
  ((b[i] ?? 0) | ((b[i + 1] ?? 0) << 8) | ((b[i + 2] ?? 0) << 16) | ((b[i + 3] ?? 0) << 24)) >>> 0

/** Lee el directorio central del ZIP sin descomprimir nada (tamaños declarados, cifrado). */
export function listZip(b: Uint8Array): ZipEntryInfo[] {
  let eocd = -1
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) {
    if (u32(b, i) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd < 0) throw new Error('No es un archivo ZIP válido o está dañado.')
  const count = u16(b, eocd + 10)
  let p = u32(b, eocd + 16)
  const out: ZipEntryInfo[] = []
  for (let k = 0; k < count; k++) {
    if (u32(b, p) !== 0x02014b50) throw new Error('El índice del ZIP está dañado.')
    const flags = u16(b, p + 8)
    const compressed = u32(b, p + 20)
    const size = u32(b, p + 24)
    const nameLen = u16(b, p + 28)
    const extraLen = u16(b, p + 30)
    const commentLen = u16(b, p + 32)
    const utf8 = (flags & 0x800) !== 0
    const nameBytes = b.subarray(p + 46, p + 46 + nameLen)
    const name = utf8 ? new TextDecoder().decode(nameBytes) : String.fromCharCode(...nameBytes)
    out.push({
      name,
      size,
      compressed,
      directory: name.endsWith('/'),
      encrypted: (flags & 1) === 1,
    })
    p += 46 + nameLen + extraLen + commentLen
  }
  if (out.some((e) => e.encrypted))
    throw new Error('Este ZIP está protegido con contraseña y no se puede abrir aquí.')
  return out
}

export function extractEntries(
  data: Uint8Array,
  names: string[],
): Promise<Record<string, Uint8Array>> {
  const wanted = new Set(names)
  return new Promise((resolve, reject) =>
    unzip(data, { filter: (f) => wanted.has(f.name) }, (err, out) =>
      err ? reject(new Error('No se pudo descomprimir: ' + err.message)) : resolve(out),
    ),
  )
}
