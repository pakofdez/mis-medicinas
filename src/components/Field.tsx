import { WarningCircleIcon } from '@phosphor-icons/react'
import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'

const inputClass =
  'mt-2 block w-full rounded-xl border-2 bg-card px-4 py-3 text-xl text-fg placeholder:text-muted-fg ' +
  'focus:border-primary focus:outline-3 focus:outline-offset-0 focus:outline-primary'

interface Common {
  label: string
  hint?: string
  error?: string
}

function Shell({ id, label, hint, error, children }: Common & { id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xl font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-lg text-muted-fg">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 flex items-center gap-2 text-lg font-semibold text-danger">
          <WarningCircleIcon size={24} weight="fill" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}

const describedBy = (id: string, hint?: string, error?: string) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

export function TextField({ label, hint, error, className = '', ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${inputClass} min-h-14 ${error ? 'border-danger' : 'border-line-strong'} ${className}`}
        {...rest}
      />
    </Shell>
  )
}

export function TextAreaField({
  label,
  hint,
  error,
  className = '',
  ...rest
}: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${inputClass} min-h-40 ${error ? 'border-danger' : 'border-line-strong'} ${className}`}
        {...rest}
      />
    </Shell>
  )
}
