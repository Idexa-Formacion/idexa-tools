import { readFileSync } from 'node:fs'
import { decompressFrames, parseGIF } from 'gifuct-js'
import { describe, expect, it } from 'vitest'
import { computePeaks, encodeWav, formatTime, levels, sliceChannels, toDb } from '../_shared/audio'
import { composeGifFrames } from '../_shared/gif'
import { parseMp4, CODEC_NAMES } from '../_shared/mp4'
import { frameTimes } from '../_shared/video'

const buf = (name: string) => {
  const b = readFileSync(`e2e/fixtures/${name}`)
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
}

describe('audio', () => {
  it('calcula picos por bloque', () => {
    const data = new Float32Array([0, 0.5, -0.5, 1, -1, 0.25])
    const p = computePeaks(data, 3)
    expect([...p.max]).toEqual([0.5, 1, 0.25])
    expect([...p.min]).toEqual([0, -0.5, -1])
  })
  it('mide pico, RMS y saturación', () => {
    const l = levels([new Float32Array([1, -1, 1, -1])])
    expect(l.peakDb).toBe(0)
    expect(l.rmsDb).toBeCloseTo(0)
    expect(l.clipping).toBe(4)
    expect(toDb(0.5)).toBeCloseTo(-6.02, 2)
    expect(levels([new Float32Array(10)]).peakDb).toBe(-Infinity)
  })
  it('codifica WAV PCM 16 bits estéreo', () => {
    const wav = encodeWav([new Float32Array([0, 1]), new Float32Array([-1, 0.5])], 8000)
    const v = new DataView(wav.buffer)
    expect(String.fromCharCode(...wav.subarray(0, 4))).toBe('RIFF')
    expect(String.fromCharCode(...wav.subarray(8, 12))).toBe('WAVE')
    expect(v.getUint32(4, true)).toBe(wav.length - 8)
    expect(v.getUint16(22, true)).toBe(2)
    expect(v.getUint32(24, true)).toBe(8000)
    expect(v.getUint32(40, true)).toBe(8)
    expect([
      v.getInt16(44, true),
      v.getInt16(46, true),
      v.getInt16(48, true),
      v.getInt16(50, true),
    ]).toEqual([0, -32768, 32767, 16383])
  })
  it('recorta con fundidos', () => {
    const ch = new Float32Array(100).fill(1)
    const [out] = sliceChannels([ch], 10, 2, 6, 1, 1)
    expect(out).toHaveLength(40)
    expect(out?.[0]).toBe(0)
    expect(out?.[20]).toBe(1)
    expect(out?.[39]).toBe(0)
  })
  it('formatea tiempos', () => {
    expect(formatTime(65.25, 2)).toBe('1:05.25')
    expect(formatTime(3.4)).toBe('0:03.4')
  })
})

describe('MP4', () => {
  it('lee marca, duración, pistas y códecs de un MP4 real', () => {
    const info = parseMp4(buf('clip.mp4'))
    expect(info.brand).toBe('isom')
    expect(info.duration).toBeCloseTo(3, 0)
    const video = info.tracks.find((t) => t.type === 'video')
    const audio = info.tracks.find((t) => t.type === 'audio')
    expect(video).toMatchObject({ codec: 'avc1', width: 320, height: 240 })
    expect(audio).toMatchObject({ codec: 'mp4a', sampleRate: 44100, channels: 1 })
    expect(CODEC_NAMES.avc1).toContain('H.264')
  })
  it('rechaza archivos que no son MP4', () => {
    expect(() => parseMp4(buf('tone.wav'))).toThrow(/MP4/)
  })
})

describe('vídeo y GIF', () => {
  it('reparte marcas de tiempo', () => {
    expect(frameTimes(10, 'count', 4)).toEqual([1.25, 3.75, 6.25, 8.75])
    expect(frameTimes(3, 'interval', 1)).toEqual([0, 1, 2])
    expect(frameTimes(1000, 'interval', 1, 5)).toHaveLength(5)
    expect(frameTimes(0, 'count', 3)).toEqual([])
  })
  it('compone los fotogramas de un GIF animado', () => {
    const gif = parseGIF(buf('anim.gif'))
    const frames = composeGifFrames(decompressFrames(gif, true), gif.lsd.width, gif.lsd.height)
    expect(frames).toHaveLength(3)
    expect(frames.map((f) => f.delay)).toEqual([100, 200, 300])
    const px = (i: number) => Array.from(frames[i]?.rgba.subarray(0, 3) ?? [])
    expect(px(0)).toEqual([255, 0, 0])
    expect(px(1)).toEqual([0, 255, 0])
    expect(px(2)).toEqual([0, 0, 255])
  })
})
