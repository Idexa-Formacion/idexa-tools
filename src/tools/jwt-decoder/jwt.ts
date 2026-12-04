import { base64ToBytes, bytesToBase64Url, utf8Decode, utf8Encode } from '@/lib/encoding'

export interface DecodedJwt {
  header: Record<string, unknown>
  payload: Record<string, unknown>
  signature: string
  parts: [string, string, string]
}

export function decodeJwt(token: string): DecodedJwt {
  const parts = token.trim().split('.')
  if (parts.length !== 3)
    throw new Error('Un JWT debe tener tres partes separadas por puntos (cabecera.payload.firma).')
  const [h, p, s] = parts as [string, string, string]
  const parse = (segment: string, name: string) => {
    try {
      const value: unknown = JSON.parse(utf8Decode(base64ToBytes(segment)))
      if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error()
      return value as Record<string, unknown>
    } catch {
      throw new Error(`La ${name} no es JSON válido codificado en Base64URL.`)
    }
  }
  return {
    header: parse(h, 'cabecera'),
    payload: parse(p, 'carga útil (payload)'),
    signature: s,
    parts: [h, p, s],
  }
}

export type TimeStatus = 'valid' | 'expired' | 'not-yet' | 'none'

export function timeStatus(
  payload: Record<string, unknown>,
  nowSec = Math.floor(Date.now() / 1000),
): TimeStatus {
  const exp = typeof payload.exp === 'number' ? payload.exp : undefined
  const nbf = typeof payload.nbf === 'number' ? payload.nbf : undefined
  if (exp === undefined && nbf === undefined) return 'none'
  if (exp !== undefined && nowSec >= exp) return 'expired'
  if (nbf !== undefined && nowSec < nbf) return 'not-yet'
  return 'valid'
}

const HMAC: Record<string, string> = { HS256: 'SHA-256', HS384: 'SHA-384', HS512: 'SHA-512' }

export function supportsHmac(alg: unknown): alg is keyof typeof HMAC {
  return typeof alg === 'string' && alg in HMAC
}

/** Verifica la firma HMAC (HS256/384/512) con Web Crypto. El secreto no sale del navegador. */
export async function verifyHmac(jwt: DecodedJwt, secret: string): Promise<boolean> {
  const alg = jwt.header.alg
  if (!supportsHmac(alg)) throw new Error('Solo se pueden verificar firmas HS256, HS384 y HS512.')
  const key = await crypto.subtle.importKey(
    'raw',
    utf8Encode(secret) as BufferSource,
    { name: 'HMAC', hash: HMAC[alg] as string },
    false,
    ['sign'],
  )
  const data = utf8Encode(`${jwt.parts[0]}.${jwt.parts[1]}`)
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, data as BufferSource))
  return bytesToBase64Url(sig) === jwt.signature
}

/** Crea un JWT HS256 (usado en pruebas). */
export async function signHs256(
  payload: object,
  secret: string,
  header: object = { alg: 'HS256', typ: 'JWT' },
): Promise<string> {
  const enc = (o: object) => bytesToBase64Url(utf8Encode(JSON.stringify(o)))
  const input = `${enc(header)}.${enc(payload)}`
  const key = await crypto.subtle.importKey(
    'raw',
    utf8Encode(secret) as BufferSource,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = new Uint8Array(
    await crypto.subtle.sign('HMAC', key, utf8Encode(input) as BufferSource),
  )
  return `${input}.${bytesToBase64Url(sig)}`
}
