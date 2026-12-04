import { beforeEach, describe, expect, it } from 'vitest'
import { createStore, get, set } from 'idb-keyval'
import { useFavorites } from './favorites/store'
import { getMostUsed, HISTORY_LIMIT, useHistory } from './history/store'
import { useSettings } from './settings/store'
import { useFileHandoff } from './drop/store'

const idb = createStore('idexatools', 'state')
const flush = () => new Promise((r) => setTimeout(r, 20))

beforeEach(() => {
  useFavorites.setState({ ids: [] })
  useHistory.setState({ entries: [] })
  useSettings.setState({ historyEnabled: true, theme: 'system' })
})

describe('favoritos', () => {
  it('marca y desmarca, y persiste en IndexedDB', async () => {
    expect(useFavorites.getState().toggle('pdf-merger')).toBe(true)
    expect(useFavorites.getState().toggle('json-formatter')).toBe(true)
    expect(useFavorites.getState().ids).toEqual(['json-formatter', 'pdf-merger'])
    expect(useFavorites.getState().toggle('pdf-merger')).toBe(false)
    await flush()
    const stored = JSON.parse((await get<string>('favorites', idb)) ?? '{}')
    expect(stored.state.ids).toEqual(['json-formatter'])
  })

  it('rehidrata desde IndexedDB (equivalente a recargar la página)', async () => {
    await flush()
    await set('favorites', JSON.stringify({ state: { ids: ['uuid-generator'] }, version: 1 }), idb)
    await useFavorites.persist.rehydrate()
    expect(useFavorites.getState().ids).toEqual(['uuid-generator'])
    expect(useFavorites.getState().hydrated).toBe(true)
  })
})

describe('historial', () => {
  it('registra solo herramienta, fecha y número de usos', async () => {
    useHistory.getState().record('file-type-detector', 1000)
    useHistory.getState().record('file-type-detector', 2000)
    const [entry] = useHistory.getState().entries
    expect(entry).toEqual({ toolId: 'file-type-detector', usedAt: 2000, count: 2 })
    await flush()
    const raw = (await get<string>('history', idb)) ?? ''
    expect(Object.keys(JSON.parse(raw).state.entries[0]).sort()).toEqual([
      'count',
      'toolId',
      'usedAt',
    ])
  })

  it('ordena por uso más reciente y limita el tamaño', () => {
    for (let i = 0; i < HISTORY_LIMIT + 10; i++) useHistory.getState().record(`tool-${i}`, i)
    const entries = useHistory.getState().entries
    expect(entries).toHaveLength(HISTORY_LIMIT)
    expect(entries[0]?.toolId).toBe(`tool-${HISTORY_LIMIT + 9}`)
  })

  it('no registra nada si el usuario lo desactiva', () => {
    useSettings.getState().setHistoryEnabled(false)
    useHistory.getState().record('file-type-detector')
    expect(useHistory.getState().entries).toEqual([])
  })

  it('permite borrar entradas y todo el historial', () => {
    useHistory.getState().record('a')
    useHistory.getState().record('b')
    useHistory.getState().remove('a')
    expect(useHistory.getState().entries.map((e) => e.toolId)).toEqual(['b'])
    useHistory.getState().clear()
    expect(useHistory.getState().entries).toEqual([])
  })

  it('calcula las más usadas con al menos dos usos', () => {
    const r = getMostUsed([
      { toolId: 'a', usedAt: 1, count: 1 },
      { toolId: 'b', usedAt: 2, count: 5 },
      { toolId: 'c', usedAt: 3, count: 3 },
    ])
    expect(r.map((e) => e.toolId)).toEqual(['b', 'c'])
  })
})

describe('traspaso de archivos', () => {
  it('entrega los archivos solo a la herramienta destino y una única vez', () => {
    const file = new File(['x'], 'x.txt')
    useFileHandoff.getState().handOff('file-type-detector', [file])
    expect(useFileHandoff.getState().take('otra')).toEqual([])
    expect(useFileHandoff.getState().take('file-type-detector')).toEqual([file])
    expect(useFileHandoff.getState().take('file-type-detector')).toEqual([])
  })
})
