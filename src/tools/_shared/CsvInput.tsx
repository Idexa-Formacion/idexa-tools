import { ClipboardPaste, FileSpreadsheet } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { FileUploader } from '@/components/files/FileUploader'
import { CheckboxField, SelectField, TextAreaField } from '@/components/tool-kit/fields'
import { Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { useInitialFiles } from '@/lib/useInitialFiles'
import { DELIMITERS, parseCsv, readTableFile, type Delimiter, type Table } from './csv'

export interface CsvSource {
  table: Table | null
  name: string
  encoding: string
}

/** Entrada de CSV común: archivo o texto pegado, con separador, cabecera y codificación detectados. */
export function useCsvSource(initialFiles: File[]) {
  const [text, setText] = useState('')
  const [name, setName] = useState('datos')
  const [encoding, setEncoding] = useState('UTF-8')
  const [delimiter, setDelimiter] = useState<Delimiter | 'auto'>('auto')
  const [header, setHeader] = useState(true)
  const [pasting, setPasting] = useState(false)

  const loadFile = useCallback(async (files: File[]) => {
    const f = files[0]
    if (!f) return
    try {
      const r = await readTableFile(f)
      setText(r.text)
      setEncoding(r.encoding)
      setName(f.name.replace(/\.[^.]+$/, '') || 'datos')
      setPasting(false)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo leer el archivo')
    }
  }, [])
  useInitialFiles(initialFiles, loadFile)

  const table = useMemo(
    () => (text.trim() ? parseCsv(text, { delimiter, header }) : null),
    [text, delimiter, header],
  )

  const input = (
    <div className="space-y-3">
      {pasting ? (
        <Panel>
          <TextAreaField
            label="Datos CSV"
            mono
            rows={8}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setEncoding('UTF-8')
            }}
            placeholder={'nombre;curso;horas\nAna;Excel;60'}
          />
          <Button variant="ghost" size="sm" onClick={() => setPasting(false)}>
            <FileSpreadsheet aria-hidden /> Abrir un archivo en su lugar
          </Button>
        </Panel>
      ) : (
        <>
          <FileUploader
            onFiles={(f) => void loadFile(f)}
            multiple={false}
            accept=".csv,.tsv,.txt,text/csv,text/plain"
            title="Arrastra un CSV o haz clic para elegirlo"
            hint="CSV o TSV, hasta 100 MB. Detecta separador y codificación (UTF-8 o la de Excel en Windows)."
          />
          <Button variant="ghost" size="sm" onClick={() => setPasting(true)}>
            <ClipboardPaste aria-hidden /> Pegar datos
          </Button>
        </>
      )}
      {table && (
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <SelectField
            label="Separador"
            value={delimiter}
            onChange={(e) => setDelimiter(e.target.value as Delimiter | 'auto')}
            options={DELIMITERS}
            className="w-48"
          />
          <CheckboxField
            label="La primera fila es la cabecera"
            checked={header}
            onChange={setHeader}
            className="pb-2"
          />
          <p className="text-muted-foreground pb-2 text-xs" data-testid="csv-summary">
            {table.rows.length.toLocaleString('es-ES')} filas · {table.headers.length} columnas ·
            separador «{table.delimiter === '\t' ? 'tab' : table.delimiter}» · {encoding}
          </p>
        </div>
      )}
      {table?.errors.length ? (
        <p className="text-warning-foreground text-xs" role="status">
          Avisos: {table.errors.join(' · ')}
        </p>
      ) : null}
    </div>
  )
  return { table, name, encoding, input, text }
}
