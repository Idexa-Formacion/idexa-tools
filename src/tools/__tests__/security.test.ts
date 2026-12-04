import { describe, expect, it } from 'vitest'
import { wordlist as spanish } from '@scure/bip39/wordlists/spanish.js'
import { randomInt, shuffle } from '@/lib/random'
import { crackTime, entropyBits, strengthOf } from '../_shared/entropy'
import { generatePassphrase, passphraseEntropy } from '../passphrase-generator/passphrase'
import { generatePassword, passwordEntropy, SETS } from '../password-generator/password'
import { randomString } from '../random-string-generator/random-string'
import { generateKey } from '../secret-key-generator/key'
import { isValidDniNie, isValidIban, luhn, redact } from '../text-redactor/redact'

describe('aleatoriedad', () => {
  it('randomInt cubre el rango sin salirse', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 2000; i++) {
      const v = randomInt(7)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(7)
      seen.add(v)
    }
    expect(seen.size).toBe(7)
    expect(() => randomInt(0)).toThrow()
    expect(shuffle([1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4])
  })
})

describe('contraseñas', () => {
  const opts = {
    length: 24,
    sets: { lower: true, upper: true, digits: true, symbols: true },
    excludeAmbiguous: true,
    requireEach: true,
  }
  it('respeta longitud, conjuntos y exclusiones', () => {
    for (let i = 0; i < 200; i++) {
      const p = generatePassword(opts)
      expect(p).toHaveLength(24)
      expect(p).toMatch(/[a-z]/)
      expect(p).toMatch(/[A-Z]/)
      expect(p).toMatch(/\d/)
      expect(p).toMatch(/[!@#$%^&*()\-_=+[\]{};:,.?/~]/)
      expect(p).not.toMatch(/[O0oIl1|]/)
    }
  })
  it('solo usa el conjunto elegido y calcula la entropía', () => {
    const digits = {
      ...opts,
      sets: { lower: false, upper: false, digits: true, symbols: false },
      excludeAmbiguous: false,
      length: 10,
    }
    expect(generatePassword(digits)).toMatch(/^\d{10}$/)
    expect(passwordEntropy(digits)).toBeCloseTo(10 * Math.log2(10))
    expect(() =>
      generatePassword({
        ...opts,
        sets: { lower: false, upper: false, digits: false, symbols: false },
      }),
    ).toThrow()
    expect(SETS.lower).toHaveLength(26)
  })
  it('valora la fuerza', () => {
    expect(strengthOf(30).label).toBe('Muy débil')
    expect(strengthOf(128).label).toBe('Muy fuerte')
    expect(entropyBits(26, 8)).toBeCloseTo(37.6, 1)
    expect(crackTime(20)).toBe('instantáneo')
    expect(crackTime(200)).toBe('más que la edad del universo')
  })
})

describe('frases de paso', () => {
  it('usa palabras de la lista y el separador', () => {
    const p = generatePassphrase(spanish, {
      words: 6,
      separator: '-',
      capitalize: false,
      stripAccents: false,
      addNumber: false,
    })
    const words = p.split('-')
    expect(words).toHaveLength(6)
    for (const w of words) expect(spanish).toContain(w)
    expect(spanish).toHaveLength(2048)
    expect(
      passphraseEntropy(2048, {
        words: 6,
        separator: '-',
        capitalize: false,
        stripAccents: false,
        addNumber: false,
      }),
    ).toBe(66)
  })
  it('quita tildes, capitaliza y añade número', () => {
    const p = generatePassphrase(['ábaco'], {
      words: 2,
      separator: ' ',
      capitalize: true,
      stripAccents: true,
      addNumber: true,
    })
    expect(p).toMatch(/^(\d\d )?Abaco (\d\d )?Abaco( \d\d)?$/)
    expect(p.match(/\d\d/g)).toHaveLength(1)
  })
})

describe('cadenas y claves', () => {
  it('genera cadenas con el alfabeto indicado', () => {
    expect(randomString('ab', 50)).toMatch(/^[ab]{50}$/)
    expect(() => randomString('aaa', 5)).toThrow()
  })
  it('genera claves del tamaño pedido', () => {
    expect(generateKey(256, 'hex')).toMatch(/^[0-9a-f]{64}$/)
    expect(generateKey(128, 'base64')).toHaveLength(24)
    expect(generateKey(256, 'base64url')).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(generateKey(256, 'hex')).not.toBe(generateKey(256, 'hex'))
  })
})

describe('redacción de datos', () => {
  it('valida DNI/NIE, IBAN y tarjetas', () => {
    expect(isValidDniNie('12345678Z')).toBe(true)
    expect(isValidDniNie('12345678A')).toBe(false)
    expect(isValidDniNie('X1234567L')).toBe(true)
    expect(isValidIban('ES91 2100 0418 4502 0005 1332')).toBe(true)
    expect(isValidIban('ES91 2100 0418 4502 0005 1333')).toBe(false)
    expect(luhn('4111 1111 1111 1111')).toBe(true)
    expect(luhn('4111 1111 1111 1112')).toBe(false)
  })
  it('sustituye datos sensibles y cuenta por tipo', () => {
    const text =
      'Ana (ana@idexa.es, 600 123 456) DNI 12345678Z, IBAN ES91 2100 0418 4502 0005 1332, tarjeta 4111 1111 1111 1111. Pedido 12345678A.'
    const r = redact(text, ['email', 'phone', 'dni', 'iban', 'card'], 'tag')
    expect(r.output).toBe(
      'Ana ([EMAIL], [PHONE]) DNI [DNI], IBAN [IBAN], tarjeta [CARD]. Pedido 12345678A.',
    )
    expect(r.counts).toMatchObject({ email: 1, phone: 1, dni: 1, iban: 1, card: 1 })
    expect(redact('ana@idexa.es', ['email'], 'partial').output).toBe('***@idexa.es')
    expect(redact('4111 1111 1111 1111', ['card'], 'partial').output).toBe('****1111')
  })
})
