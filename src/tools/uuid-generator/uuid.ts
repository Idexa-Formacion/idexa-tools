import { bytesToHex } from '@/lib/encoding'
import { randomBytes } from '@/lib/random'

export function uuidV4(): string {
  return crypto.randomUUID()
}

/** UUID v7 (RFC 9562): 48 bits de marca de tiempo en ms + aleatoriedad. Ordenable por fecha. */
export function uuidV7(now = Date.now()): string {
  const bytes = randomBytes(16)
  const ts = BigInt(now)
  for (let i = 0; i < 6; i++) bytes[i] = Number((ts >> BigInt(8 * (5 - i))) & 0xffn)
  bytes[6] = 0x70 | ((bytes[6] ?? 0) & 0x0f)
  bytes[8] = 0x80 | ((bytes[8] ?? 0) & 0x3f)
  const hex = bytesToHex(bytes)
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function formatUuid(
  uuid: string,
  opts: { uppercase: boolean; hyphens: boolean; braces: boolean },
): string {
  let u = opts.hyphens ? uuid : uuid.replace(/-/g, '')
  if (opts.uppercase) u = u.toUpperCase()
  return opts.braces ? `{${u}}` : u
}
