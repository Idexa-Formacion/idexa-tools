import { describe, expect, it } from 'vitest'
import { decodeToText, encodeText } from '../base64-tool/base64'
import { computeDiff, toUnified } from '../diff-checker/diff'
import { digest, digestAll } from '../hash-generator/hash'
import { decodeHtml, encodeHtml } from '../html-encoder-decoder/html'
import { decodeJwt, signHs256, timeStatus, verifyHmac } from '../jwt-decoder/jwt'
import { runRegex } from '../regex-tester/regex'
import { formatSql } from '../sql-formatter/sql'
import { formats, parseTimestamp } from '../timestamp-converter/timestamp'
import { decodeUrl, encodeUrl, parseUrl } from '../url-encoder-decoder/url'
import { formatUuid, UUID_RE, uuidV4, uuidV7 } from '../uuid-generator/uuid'
import { formatYaml, jsonToYaml } from '../yaml-formatter/yaml'
import { utf8Encode } from '@/lib/encoding'

describe('regex', () => {
  it('devuelve coincidencias, grupos y sustitución', () => {
    const r = runRegex('(\\w+)@(?<dom>\\w+)\\.com', 'g', 'a@b.com x c@d.com', '$<dom>')
    expect(r.matches.map((m) => m.text)).toEqual(['a@b.com', 'c@d.com'])
    expect(r.matches[0]?.groups[0]).toBe('a')
    expect(r.matches[1]?.named.dom).toBe('d')
    expect(r.replaced).toBe('b x d')
  })
  it('informa de expresiones no válidas y no itera infinito con coincidencias vacías', () => {
    expect(runRegex('(', 'g', 'x').error).toBeTruthy()
    expect(runRegex('a*', 'g', 'bbb').matches).toHaveLength(4)
  })
})

describe('diff', () => {
  it('cuenta líneas añadidas y eliminadas', () => {
    const r = computeDiff('a\nb\nc\n', 'a\nB\nc\nd\n', 'lines')
    expect(r).toMatchObject({ added: 2, removed: 1, identical: false })
    expect(toUnified(r.changes)).toContain('- b')
    expect(computeDiff('Hola', 'hola', 'chars', true).identical).toBe(true)
  })
})

describe('JWT', () => {
  it('decodifica, comprueba fechas y verifica HS256', async () => {
    const token = await signHs256({ sub: '42', name: 'Ana', exp: 2_000_000_000 }, 'secreto')
    const jwt = decodeJwt(token)
    expect(jwt.header.alg).toBe('HS256')
    expect(jwt.payload.name).toBe('Ana')
    expect(timeStatus(jwt.payload, 1_700_000_000)).toBe('valid')
    expect(timeStatus(jwt.payload, 2_100_000_000)).toBe('expired')
    expect(await verifyHmac(jwt, 'secreto')).toBe(true)
    expect(await verifyHmac(jwt, 'otro')).toBe(false)
  })
  it('rechaza tokens mal formados', () => {
    expect(() => decodeJwt('abc')).toThrow(/tres partes/)
    expect(() => decodeJwt('a.b.c')).toThrow(/cabecera/)
  })
})

describe('codificadores', () => {
  it('Base64 con UTF-8 y variante URL-safe', () => {
    expect(encodeText('ñandú €', false)).toBe('w7FhbmTDuiDigqw=')
    expect(encodeText('??>', true)).toBe('Pz8-')
    expect(decodeToText('w7FhbmTDuiDigqw=').text).toBe('ñandú €')
    expect(decodeToText('Pz8-').text).toBe('??>')
    expect(decodeToText('AP8=').binary).toBe(true)
  })
  it('URL', () => {
    expect(encodeUrl('a b&c=ñ', 'component')).toBe('a%20b%26c%3D%C3%B1')
    expect(encodeUrl('https://x.es/a b?q=ñ', 'full')).toBe('https://x.es/a%20b?q=%C3%B1')
    expect(decodeUrl('a+b%20c', true)).toBe('a b c')
    expect(() => decodeUrl('%E0%A4%A', false)).toThrow()
    expect(parseUrl('https://x.es/p?a=1&b=dos#f')?.params).toEqual([
      ['a', '1'],
      ['b', 'dos'],
    ])
    expect(parseUrl('no es url')).toBeNull()
  })
  it('HTML', () => {
    expect(encodeHtml('<a href="x">Tom & Jerry\'s</a>', false)).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;',
    )
    expect(encodeHtml('café €', true)).toBe('caf&#xE9; &#x20AC;')
    expect(decodeHtml('&lt;b&gt; &amp; &euro; &#xE9; &aacute;')).toBe('<b> & € é á')
    expect(decodeHtml('</textarea><script>x</script>')).toBe('</textarea><script>x</script>')
  })
})

describe('hash', () => {
  it('calcula SHA conocidos', async () => {
    expect(await digest('SHA-256', utf8Encode('abc') as BufferSource)).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
    const all = await digestAll(utf8Encode('') as BufferSource)
    expect(all['SHA-1']).toBe('da39a3ee5e6b4b0d3255bfef95601890afd80709')
    expect(all['SHA-512']).toHaveLength(128)
  })
})

describe('UUID', () => {
  it('genera v4 y v7 válidos y únicos', () => {
    const v4 = uuidV4()
    const v7 = uuidV7(1_700_000_000_000)
    expect(v4).toMatch(UUID_RE)
    expect(v7).toMatch(UUID_RE)
    expect(v7[14]).toBe('7')
    expect(v7.startsWith('018bcfe5-6800')).toBe(true)
    expect(new Set(Array.from({ length: 500 }, uuidV4)).size).toBe(500)
    expect(uuidV7(2) > uuidV7(1)).toBe(true)
    expect(formatUuid('abcd-ef', { uppercase: true, hyphens: false, braces: true })).toBe(
      '{ABCDEF}',
    )
  })
})

describe('timestamp', () => {
  it('detecta segundos, milisegundos e ISO', () => {
    expect(parseTimestamp('1735689600')?.date.toISOString()).toBe('2025-01-01T00:00:00.000Z')
    expect(parseTimestamp('1735689600000')?.detected).toBe('milliseconds')
    expect(parseTimestamp('2025-01-01T00:00:00Z')?.detected).toBe('iso')
    expect(parseTimestamp('mañana')).toBeNull()
    const f = formats(new Date('2025-01-01T00:00:00Z'), 'UTC')
    expect(f.seconds).toBe('1735689600')
    expect(f.local).toContain('2025')
  })
})

describe('formateadores', () => {
  it('SQL', () => {
    expect(formatSql('select a,b from t where x=1', 'sql', 'upper', 2)).toBe(
      'SELECT\n  a,\n  b\nFROM\n  t\nWHERE\n  x = 1',
    )
  })
  it('YAML', () => {
    const r = formatYaml('a:   1\nb: [x, y]\n', 2)
    expect(JSON.parse(r.json)).toEqual({ a: 1, b: ['x', 'y'] })
    expect(r.yaml).toContain('a: 1')
    expect(formatYaml('---\na: 1\n---\nb: 2\n', 2).documents).toBe(2)
    expect(() => formatYaml('a: [1, 2', 2)).toThrow()
    expect(jsonToYaml('{"curso":"Excel","horas":60}', 2)).toBe('curso: Excel\nhoras: 60\n')
  })
})
