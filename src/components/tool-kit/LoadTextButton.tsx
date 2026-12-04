import { FileUp } from 'lucide-react'
import { useRef } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { readTextFile } from '@/lib/textFile'

/** Botón para cargar un archivo de texto en un campo. */
export function LoadTextButton({
  onText,
  accept = '.txt,.md,.csv,.json,.log,.xml,.yaml,.yml,.sql,.html,text/*',
  label = 'Abrir archivo',
}: {
  onText: (text: string, file: File) => void
  accept?: string
  label?: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        data-testid="text-file-input"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          try {
            onText(await readTextFile(file), file)
          } catch (error) {
            toast.error(error instanceof Error ? error.message : 'No se pudo leer el archivo')
          }
        }}
      />
      <Button variant="ghost" size="sm" onClick={() => ref.current?.click()}>
        <FileUp aria-hidden />
        {label}
      </Button>
    </>
  )
}
