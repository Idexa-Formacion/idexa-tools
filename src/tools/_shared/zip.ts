import { unzip, zip, type Unzipped, type Zippable } from 'fflate'

export async function createZip(
  files: { name: string; data: Uint8Array }[],
  level: 0 | 1 | 6 | 9 = 6,
): Promise<Uint8Array> {
  const tree: Zippable = {}
  const used = new Set<string>()
  for (const f of files) {
    let name = f.name.replace(/^\/+/, '').replace(/\.\.(\/|\\)/g, '')
    if (used.has(name)) {
      const dot = name.lastIndexOf('.')
      let n = 2
      const base = dot > 0 ? name.slice(0, dot) : name
      const ext = dot > 0 ? name.slice(dot) : ''
      while (used.has(`${base} (${n})${ext}`)) n++
      name = `${base} (${n})${ext}`
    }
    used.add(name)
    tree[name] = [f.data, { level }]
  }
  return new Promise((resolve, reject) =>
    zip(tree, { level }, (err, data) => (err ? reject(err) : resolve(data))),
  )
}

export async function zipBlobs(files: { name: string; blob: Blob }[]): Promise<Blob> {
  const data = await Promise.all(
    files.map(async (f) => ({ name: f.name, data: new Uint8Array(await f.blob.arrayBuffer()) })),
  )
  // Las imágenes ya están comprimidas: se guardan sin recomprimir (más rápido).
  return new Blob([(await createZip(data, 0)) as BlobPart], { type: 'application/zip' })
}

export function readZip(data: Uint8Array): Promise<Unzipped> {
  return new Promise((resolve, reject) =>
    unzip(data, (err, out) => (err ? reject(err) : resolve(out))),
  )
}
