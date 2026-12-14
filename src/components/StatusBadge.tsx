import { BellRingingIcon, CheckCircleIcon, ClockIcon, MinusCircleIcon, WarningCircleIcon, type Icon } from '@phosphor-icons/react'
import type { DoseStatus } from '../lib/schedule'

const STYLES: Record<DoseStatus, { label: string; icon: Icon; className: string }> = {
  pending: { label: 'Más tarde', icon: ClockIcon, className: 'bg-surface text-muted-fg border-line' },
  due: { label: 'Es hora', icon: BellRingingIcon, className: 'bg-warning-soft text-warning border-warning' },
  late: { label: 'Atrasada', icon: WarningCircleIcon, className: 'bg-danger-soft text-danger border-danger' },
  missed: { label: 'No registrada', icon: WarningCircleIcon, className: 'bg-danger-soft text-danger border-danger' },
  taken: { label: 'Tomada', icon: CheckCircleIcon, className: 'bg-success-soft text-success border-success' },
  skipped: { label: 'Omitida', icon: MinusCircleIcon, className: 'bg-surface text-muted-fg border-line-strong' },
}

/** Estado siempre con icono + texto (nunca solo color). */
export function StatusBadge({ status }: { status: DoseStatus }) {
  const { label, icon: StatusIcon, className } = STYLES[status]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-0.5 text-lg font-semibold ${className}`}>
      <StatusIcon size={24} weight="bold" aria-hidden="true" />
      {label}
    </span>
  )
}
