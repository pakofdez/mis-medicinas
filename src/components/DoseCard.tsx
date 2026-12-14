import { CheckIcon } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { formatClock, formatTime } from '../lib/dates'
import { formLabel } from '../lib/labels'
import type { Dose } from '../lib/schedule'
import { Button } from './Button'
import { StatusBadge } from './StatusBadge'

interface Props {
  dose: Dose
  onTake: () => void
  onSkip: () => void
  onClear: () => void
}

const BORDER: Record<Dose['status'], string> = {
  pending: 'border-line',
  due: 'border-warning',
  late: 'border-danger',
  missed: 'border-danger',
  taken: 'border-success',
  skipped: 'border-line',
}

export function DoseCard({ dose, onTake, onSkip, onClear }: Props) {
  const { medication: med, status, log } = dose
  const done = status === 'taken' || status === 'skipped'

  return (
    <article
      aria-label={`${med.name}, ${formatTime(dose.time)}`}
      className={`rounded-3xl border-2 bg-card p-5 ${BORDER[status]} ${status === 'due' || status === 'late' ? 'border-[3px]' : ''}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xl font-bold text-muted-fg">{formatTime(dose.time)}</p>
        <StatusBadge status={status} />
      </div>

      <h3 className="mt-2 text-2xl font-bold break-words">
        <Link to={`/medicinas/${med.id}`} className="underline-offset-4 hover:underline">
          {med.name}
        </Link>
      </h3>
      <p className="text-xl">
        {[med.dose, formLabel(med.form)].filter(Boolean).join(' · ')}
      </p>
      {med.instructions && <p className="mt-1 text-lg text-muted-fg">{med.instructions}</p>}

      {done ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {status === 'taken' && log && (
            <p className="text-lg font-semibold text-success">Registrada a las {formatClock(log.takenAt)}</p>
          )}
          <Button variant="ghost" size="md" onClick={onClear}>
            Corregir
          </Button>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          <Button variant={status === 'pending' ? 'secondary' : 'success'} onClick={onTake} icon={<CheckIcon size={28} weight="bold" aria-hidden="true" />}>
            Ya la tomé
          </Button>
          <Button variant="ghost" size="md" onClick={onSkip} className="self-center">
            No la voy a tomar
          </Button>
        </div>
      )}
    </article>
  )
}
