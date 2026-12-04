import { format, type SqlLanguage } from 'sql-formatter'

export function formatSql(
  sql: string,
  language: SqlLanguage,
  keywordCase: 'upper' | 'lower' | 'preserve',
  indent: number,
): string {
  return format(sql, { language, keywordCase, tabWidth: indent, linesBetweenQueries: 1 })
}
