export type QrKind = 'url' | 'text' | 'wifi' | 'email' | 'phone'

export interface WifiData {
  ssid: string
  password: string
  security: 'WPA' | 'WEP' | 'nopass'
  hidden: boolean
}

const escapeWifi = (s: string) => s.replace(/([\\;,:"])/g, '\\$1')

export function wifiPayload(w: WifiData): string {
  return `WIFI:T:${w.security};S:${escapeWifi(w.ssid)};${w.security === 'nopass' ? '' : `P:${escapeWifi(w.password)};`}${w.hidden ? 'H:true;' : ''};`
}

export function emailPayload(to: string, subject: string, body: string): string {
  const params = new URLSearchParams()
  if (subject) params.set('subject', subject)
  if (body) params.set('body', body)
  const q = params.toString().replace(/\+/g, '%20')
  return `mailto:${to}${q ? `?${q}` : ''}`
}

export function phonePayload(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
