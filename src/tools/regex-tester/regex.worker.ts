import { runRegex } from './regex'

self.onmessage = (
  event: MessageEvent<{ pattern: string; flags: string; text: string; replacement?: string }>,
) => {
  const { pattern, flags, text, replacement } = event.data
  self.postMessage(runRegex(pattern, flags, text, replacement))
}
