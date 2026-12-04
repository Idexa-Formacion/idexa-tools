import type { SqlLanguage } from 'sql-formatter'
import { useCallback, useMemo, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { SelectField, TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { useInitialText } from '@/lib/textFile'
import { OutputField } from '@/components/tool-kit/OutputField'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useRecordOnce } from '@/lib/useRecordOnce'
import { formatSql } from './sql'

const DIALECTS: { value: SqlLanguage; label: string }[] = [
  { value: 'sql', label: 'SQL estándar' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'mariadb', label: 'MariaDB' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'tsql', label: 'SQL Server (T-SQL)' },
  { value: 'plsql', label: 'Oracle PL/SQL' },
  { value: 'sqlite', label: 'SQLite' },
  { value: 'bigquery', label: 'BigQuery' },
  { value: 'snowflake', label: 'Snowflake' },
]

export default function SqlFormatter({ initialFiles, onRun }: ToolComponentProps) {
  const [sql, setSql] = useState('')
  const [lang, setLang] = useState<SqlLanguage>('sql')
  const [kw, setKw] = useState<'upper' | 'lower' | 'preserve'>('upper')
  const [indent, setIndent] = useState(2)
  useInitialText(
    initialFiles,
    useCallback((t: string) => setSql(t), []),
  )
  const result = useMemo(() => {
    if (!sql.trim()) return { out: '', error: '' }
    try {
      return { out: formatSql(sql, lang, kw, indent), error: '' }
    } catch (e) {
      return {
        out: '',
        error: e instanceof Error ? (e.message.split('\n')[0] ?? '') : 'No se pudo formatear',
      }
    }
  }, [sql, lang, kw, indent])
  useRecordOnce(onRun, Boolean(result.out))
  return (
    <ToolStack>
      <Panel>
        <div className="grid gap-4 sm:grid-cols-3">
          <SelectField
            label="Dialecto"
            value={lang}
            onChange={(e) => setLang(e.target.value as SqlLanguage)}
            options={DIALECTS}
          />
          <SelectField
            label="Palabras clave"
            value={kw}
            onChange={(e) => setKw(e.target.value as typeof kw)}
            options={[
              { value: 'upper', label: 'MAYÚSCULAS' },
              { value: 'lower', label: 'minúsculas' },
              { value: 'preserve', label: 'Sin cambios' },
            ]}
          />
          <SelectField
            label="Sangría"
            value={String(indent)}
            onChange={(e) => setIndent(Number(e.target.value))}
            options={[
              { value: '2', label: '2 espacios' },
              { value: '4', label: '4 espacios' },
            ]}
          />
        </div>
        <TextAreaField
          label="SQL"
          mono
          rows={8}
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          error={result.error}
          placeholder="select id, nombre from alumnos where curso = 'Excel' order by nombre"
          action={<LoadTextButton onText={setSql} accept=".sql,.txt,text/*" />}
        />
      </Panel>
      <Panel>
        <OutputField label="SQL formateado" value={result.out} filename="consulta.sql" rows={12} />
      </Panel>
    </ToolStack>
  )
}
