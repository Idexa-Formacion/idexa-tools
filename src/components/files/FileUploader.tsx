import { Upload } from 'lucide-react'
import { useCallback, useId, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface FileUploaderProps {
  onFiles: (files: File[]) => void
  multiple?: boolean
  accept?: string
  disabled?: boolean
  title?: string
  hint?: ReactNode
  className?: string
  children?: ReactNode
}

/**
 * Zona de carga reutilizable: clic, teclado (Enter/Espacio) y arrastrar y soltar.
 * No lee ni sube nada: solo entrega los File seleccionados al llamador.
 */
export function FileUploader({
  onFiles,
  multiple = true,
  accept,
  disabled,
  title = 'Arrastra archivos aquí o haz clic para elegir',
  hint,
  className,
  children,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const depth = useRef(0)
  const hintId = useId()

  const emit = useCallback(
    (list: FileList | null) => {
      if (!list || list.length === 0) return
      const files = Array.from(list)
      onFiles(multiple ? files : files.slice(0, 1))
    },
    [multiple, onFiles],
  )

  return (
    <div
      onDragEnter={(e) => {
        if (disabled || !e.dataTransfer.types.includes('Files')) return
        e.preventDefault()
        depth.current++
        setDragging(true)
      }}
      onDragOver={(e) => {
        if (disabled || !e.dataTransfer.types.includes('Files')) return
        e.preventDefault()
        e.dataTransfer.dropEffect = 'copy'
      }}
      onDragLeave={() => {
        depth.current = Math.max(0, depth.current - 1)
        if (depth.current === 0) setDragging(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        depth.current = 0
        setDragging(false)
        if (!disabled) emit(e.dataTransfer.files)
      }}
      data-dragging={dragging || undefined}
      className={cn(
        'border-border-strong bg-surface relative rounded-lg border-2 border-dashed transition-colors',
        dragging && 'border-primary bg-primary-soft/60',
        disabled && 'opacity-60',
        className,
      )}
    >
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        multiple={multiple}
        accept={accept}
        disabled={disabled}
        onChange={(e) => {
          emit(e.target.files)
          e.target.value = ''
        }}
        data-testid="file-input"
      />
      {children ?? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          aria-describedby={hint ? hintId : undefined}
          className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-lg px-6 py-10 text-center"
        >
          <Upload className="text-primary size-6" aria-hidden />
          <span className="text-foreground text-sm font-medium">{title}</span>
          {hint && (
            <span id={hintId} className="text-muted-foreground text-xs">
              {hint}
            </span>
          )}
        </button>
      )}
    </div>
  )
}
