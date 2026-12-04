declare module 'gifenc' {
  export type Palette = number[][]
  export interface GIFEncoderInstance {
    writeFrame(
      index: Uint8Array,
      width: number,
      height: number,
      opts?: {
        palette?: Palette
        delay?: number
        repeat?: number
        transparent?: boolean
        dispose?: number
      },
    ): void
    finish(): void
    bytes(): Uint8Array
  }
  export function GIFEncoder(opts?: { auto?: boolean }): GIFEncoderInstance
  export function quantize(
    rgba: Uint8Array | Uint8ClampedArray,
    maxColors: number,
    opts?: { format?: string },
  ): Palette
  export function applyPalette(
    rgba: Uint8Array | Uint8ClampedArray,
    palette: Palette,
    format?: string,
  ): Uint8Array
}

declare module 'gifuct-js' {
  export interface ParsedFrame {
    dims: { width: number; height: number; top: number; left: number }
    delay: number
    disposalType: number
    patch: Uint8ClampedArray
  }
  export interface ParsedGif {
    lsd: { width: number; height: number }
    frames: unknown[]
  }
  export function parseGIF(buffer: ArrayBuffer): ParsedGif
  export function decompressFrames(gif: ParsedGif, buildImagePatches: boolean): ParsedFrame[]
}
