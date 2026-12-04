import { bytesToHex } from '@/lib/encoding'

export const HASH_ALGORITHMS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const
export type HashAlgorithm = (typeof HASH_ALGORITHMS)[number]

export async function digest(algorithm: HashAlgorithm, data: BufferSource): Promise<string> {
  return bytesToHex(new Uint8Array(await crypto.subtle.digest(algorithm, data)))
}

export async function digestAll(data: BufferSource): Promise<Record<HashAlgorithm, string>> {
  const entries = await Promise.all(
    HASH_ALGORITHMS.map(async (a) => [a, await digest(a, data)] as const),
  )
  return Object.fromEntries(entries) as Record<HashAlgorithm, string>
}

export const MAX_HASH_FILE = 500 * 1024 * 1024
