import { parseAllDocuments, stringify } from 'yaml'

export interface YamlResult {
  yaml: string
  json: string
  documents: number
}

export function formatYaml(source: string, indent: number): YamlResult {
  const docs = parseAllDocuments(source, { prettyErrors: true })
  for (const doc of docs) {
    const err = doc.errors[0]
    if (err) throw new Error(err.message)
  }
  const values = docs.map((d) => d.toJS({ maxAliasCount: 100 }) as unknown)
  const yaml = docs.map((d) => d.toString({ indent, lineWidth: 0 })).join('---\n')
  const json = JSON.stringify(values.length === 1 ? values[0] : values, null, indent)
  return { yaml, json, documents: docs.length }
}

export function jsonToYaml(source: string, indent: number): string {
  return stringify(JSON.parse(source), { indent, lineWidth: 0 })
}
