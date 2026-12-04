import {
  base64ToBytes,
  bytesToBase64,
  bytesToBase64Url,
  utf8Decode,
  utf8Encode,
} from '@/lib/encoding'

export const MAX_BASE64_FILE = 25 * 1024 * 1024

export function encodeText(text: string, urlSafe: boolean): string {
  const bytes = utf8Encode(text)
  return urlSafe ? bytesToBase64Url(bytes) : bytesToBase64(bytes)
}

export function decodeToText(b64: string): { text: string; binary: boolean; bytes: Uint8Array } {
  const bytes = base64ToBytes(b64)
  try {
    return { text: utf8Decode(bytes), binary: false, bytes }
  } catch {
    return { text: '', binary: true, bytes }
  }
}
