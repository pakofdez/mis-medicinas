import { useEffect, useId, useRef } from 'react'
import { Button } from './Button'

interface Props {
  open: boolean
  title: string
  message?: string
  /** Texto específico, por ejemplo "Borrar Losartán". */
  confirmLabel: string
  /** Por ejemplo "Conservar". */
  cancelLabel: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ open, title, message, confirmLabel, cancelLabel, danger, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-card p-6 text-fg"
    >
      <h2 id={titleId} className="text-2xl font-bold">
        {title}
      </h2>
      {message && <p className="mt-3 text-lg">{message}</p>}
      <div className="mt-6 flex flex-col gap-3">
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
          {confirmLabel}
        </Button>
        {/* El foco inicial va a la opción segura para evitar borrados accidentales */}
        <Button variant="secondary" onClick={onCancel} autoFocus>
          {cancelLabel}
        </Button>
      </div>
    </dialog>
  )
}
