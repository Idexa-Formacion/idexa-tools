import { FileText } from 'lucide-react'
import { useCallback, useState } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { FileUploader } from '@/components/files/FileUploader'
import { readTextFile, useInitialText } from '@/lib/textFile'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { MarkdownView } from '../_shared/MarkdownView'
import { toast } from 'sonner'

export default function MarkdownPreview({ initialFiles, onRun }: ToolComponentProps) {
  const [doc, setDoc] = useState<{ name: string; text: string } | null>(null)
  const show = useCallback(
    (text: string, name = initialFiles[0]?.name ?? 'documento.md') => {
      setDoc({ name, text })
      onRun()
    },
    [initialFiles, onRun],
  )
  useInitialText(initialFiles, show)
  const load = async (files: File[]) => {
    const file = files[0]
    if (!file) return
    try {
      show(await readTextFile(file), file.name)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo leer el archivo')
    }
  }
  return (
    <ToolStack>
      {!doc ? (
        <>
          <FileUploader
            onFiles={(f) => void load(f)}
            multiple={false}
            accept=".md,.markdown,.txt,text/markdown,text/plain"
            title="Arrastra un archivo Markdown o haz clic para elegirlo"
            hint="El HTML se sanea antes de mostrarse: no se ejecutan scripts."
          />
          <EmptyState icon={FileText} title="Ningún documento abierto" compact />
        </>
      ) : (
        <Panel
          title={doc.name}
          actions={
            <Button variant="ghost" size="sm" onClick={() => setDoc(null)}>
              Abrir otro
            </Button>
          }
        >
          <MarkdownView source={doc.text} />
        </Panel>
      )}
    </ToolStack>
  )
}
