import { CheckIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

interface Props {
  selected: boolean
  onToggle: () => void
  children: ReactNode
  /** radio: elección única; checkbox: múltiple. */
  role?: 'radio' | 'checkbox'
  className?: string
}

/** Opción grande seleccionable, con check visible además del color. */
export function Chip({ selected, onToggle, children, role = 'checkbox', className = '' }: Props) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onToggle}
      className={
        'inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 px-4 py-2 text-xl font-semibold transition-colors duration-200 ' +
        (selected
          ? 'border-primary bg-primary text-on-primary'
          : 'border-line-strong bg-card text-fg hover:bg-primary-soft') +
        ' ' +
        className
      }
    >
      {selected && <CheckIcon size={24} weight="bold" aria-hidden="true" />}
      {children}
    </button>
  )
}
