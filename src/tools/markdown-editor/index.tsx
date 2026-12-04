import { Download } from 'lucide-react'
import { useCallback, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { CopyButton } from '@/components/tool-kit/CopyButton'
import { TextAreaField } from '@/components/tool-kit/fields'
import { LoadTextButton } from '@/components/tool-kit/LoadTextButton'
import { useInitialText } from '@/lib/textFile'
import { Panel } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { downloadText } from '@/lib/download'
import { renderMarkdown, standaloneHtml } from '../_shared/markdown'
import { MarkdownView } from '../_shared/MarkdownView'

const SAMPLE = `# Título del documento

Escribe **Markdown** y verás la vista previa al instante.

- Listas
- [Enlaces](https://tools.idexaformacion.com)
- \`código en línea\`

| Columna | Valor |
|---|---|
| A | 1 |
`

export default function MarkdownEditor({ initialFiles, onRun }: ToolComponentProps) {
  const [text, setText] = useState(SAMPLE)
  useInitialText(
    initialFiles,
    useCallback((t: string) => setText(t), []),
  )
  const exportFile = (kind: 'md' | 'html') => {
    onRun()
    if (kind === 'md') downloadText(text, 'documento.md', 'text/markdown;charset=utf-8')
    else
      downloadText(
        standaloneHtml(renderMarkdown(text)),
        'documento.html',
        'text/html;charset=utf-8',
      )
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel
        title="Markdown"
        actions={<LoadTextButton onText={setText} accept=".md,.markdown,.txt,text/*" />}
      >
        <TextAreaField
          label="Contenido Markdown"
          srOnlyLabel
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={22}
          mono
        />
      </Panel>
      <Panel
        title="Vista previa"
        actions={
          <>
            <CopyButton getText={() => renderMarkdown(text)} label="Copiar HTML" variant="ghost" />
            <Button variant="secondary" size="sm" onClick={() => exportFile('md')}>
              <Download aria-hidden /> .md
            </Button>
            <Button variant="secondary" size="sm" onClick={() => exportFile('html')}>
              <Download aria-hidden /> .html
            </Button>
          </>
        }
      >
        <MarkdownView source={text} />
      </Panel>
    </div>
  )
}
