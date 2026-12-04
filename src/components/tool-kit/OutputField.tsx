import { Download } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { downloadText } from '@/lib/download'
import { CopyButton } from './CopyButton'
import { TextAreaField } from './fields'

interface OutputFieldProps {
  label: ReactNode
  value: string
  filename?: string
  mime?: string
  mono?: boolean
  rows?: number
  placeholder?: string
  hint?: ReactNode
}

/** Resultado de solo lectura con acciones de copiar y descargar. */
export function OutputField({
  label,
  value,
  filename,
  mime,
  mono = true,
  rows = 8,
  placeholder,
  hint,
}: OutputFieldProps) {
  return (
    <TextAreaField
      label={label}
      value={value}
      readOnly
      mono={mono}
      rows={rows}
      placeholder={placeholder ?? 'El resultado aparecerá aquí'}
      hint={hint}
      data-testid="tool-output"
      action={
        <div className="flex gap-1.5">
          <CopyButton getText={() => value} disabled={!value} variant="ghost" />
          {filename && (
            <Button
              variant="ghost"
              size="sm"
              disabled={!value}
              onClick={() => downloadText(value, filename, mime)}
            >
              <Download aria-hidden />
              Descargar
            </Button>
          )}
        </div>
      }
    />
  )
}
