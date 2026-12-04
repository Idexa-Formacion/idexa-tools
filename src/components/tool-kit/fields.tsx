import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/lib/utils'

const control =
  'w-full rounded-md border border-border bg-surface text-sm text-foreground shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 disabled:opacity-60 aria-[invalid=true]:border-destructive'

interface FieldProps {
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  className?: string
  children: (ids: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode
  /** Ocultar visualmente la etiqueta (se mantiene para lectores de pantalla). */
  srOnlyLabel?: boolean
  action?: ReactNode
}

export function Field({
  label,
  hint,
  error,
  className,
  children,
  srOnlyLabel,
  action,
}: FieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy =
    [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('space-y-1.5', className)}>
      <div
        className={cn('flex items-end justify-between gap-2', srOnlyLabel && !action && 'sr-only')}
      >
        <label
          htmlFor={id}
          className={cn('text-foreground text-[13px] font-medium', srOnlyLabel && 'sr-only')}
        >
          {label}
        </label>
        {action}
      </div>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {hint && !error && (
        <p id={hintId} className="text-muted-foreground text-xs">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-destructive text-xs">
          {error}
        </p>
      )}
    </div>
  )
}

type Common = {
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  className?: string
  srOnlyLabel?: boolean
  action?: ReactNode
}

export function TextAreaField({
  label,
  hint,
  error,
  className,
  srOnlyLabel,
  action,
  mono,
  ...props
}: Common & TextareaHTMLAttributes<HTMLTextAreaElement> & { mono?: boolean }) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      className={className}
      srOnlyLabel={srOnlyLabel}
      action={action}
    >
      {({ id, describedBy, invalid }) => (
        <textarea
          id={id}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          spellCheck={mono ? false : undefined}
          rows={8}
          {...props}
          className={cn(
            control,
            'min-h-32 resize-y px-3 py-2.5 leading-relaxed',
            mono && 'font-mono text-[13px]',
          )}
        />
      )}
    </Field>
  )
}

export function InputField({
  label,
  hint,
  error,
  className,
  srOnlyLabel,
  action,
  mono,
  ...props
}: Common & InputHTMLAttributes<HTMLInputElement> & { mono?: boolean }) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      className={className}
      srOnlyLabel={srOnlyLabel}
      action={action}
    >
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          {...props}
          className={cn(
            control,
            'h-9 px-3',
            mono && 'font-mono text-[13px]',
            props.type === 'color' && 'h-9 cursor-pointer p-1',
          )}
        />
      )}
    </Field>
  )
}

export function SelectField({
  label,
  hint,
  error,
  className,
  srOnlyLabel,
  action,
  options,
  ...props
}: Common &
  SelectHTMLAttributes<HTMLSelectElement> & {
    options: readonly { value: string; label: string }[]
  }) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      className={className}
      srOnlyLabel={srOnlyLabel}
      action={action}
    >
      {({ id, describedBy, invalid }) => (
        <select
          id={id}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          {...props}
          className={cn(control, 'h-9 cursor-pointer px-2.5')}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}

export function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
  className,
  hint,
}: {
  label: ReactNode
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  format?: (value: number) => string
  className?: string
  hint?: ReactNode
}) {
  return (
    <Field
      label={label}
      className={className}
      hint={hint}
      action={
        <span className="text-muted-foreground text-xs font-medium tabular-nums">
          {format ? format(value) : value}
        </span>
      }
    >
      {({ id, describedBy }) => (
        <input
          id={id}
          type="range"
          aria-describedby={describedBy}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-[var(--primary)]"
        />
      )}
    </Field>
  )
}

export function CheckboxField({
  label,
  checked,
  onChange,
  hint,
  className,
}: {
  label: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  hint?: ReactNode
  className?: string
}) {
  const id = useId()
  return (
    <div className={cn('flex items-start gap-2.5', className)}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-4 shrink-0 cursor-pointer rounded accent-[var(--primary)]"
      />
      <label htmlFor={id} className="text-foreground cursor-pointer text-sm">
        {label}
        {hint && <span className="text-muted-foreground block text-xs">{hint}</span>}
      </label>
    </div>
  )
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <p className="text-foreground text-[13px] font-medium" id={`seg-${label}`}>
        {label}
      </p>
      <div
        role="radiogroup"
        aria-labelledby={`seg-${label}`}
        className="border-border bg-surface-2 inline-flex flex-wrap rounded-md border p-0.5"
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              'inline-flex h-8 cursor-pointer items-center rounded-[5px] px-3 text-[13px] font-medium transition-colors',
              value === o.value
                ? 'bg-surface text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
