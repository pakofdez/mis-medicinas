import { BellRingingIcon, CalendarBlankIcon, ConfettiIcon, PlusIcon } from '@phosphor-icons/react'
import { ButtonLink } from '../components/Button'
import { DoseList } from '../components/DoseList'
import { PageHeader } from '../components/PageHeader'
import { useLogsForDates, useMedications } from '../hooks/useData'
import { useNow } from '../hooks/useNow'
import { formatLongDate, toDateKey } from '../lib/dates'
import { getDosesForDay, summarize } from '../lib/schedule'

export function Today() {
  const now = useNow()
  const today = toDateKey(now)
  const meds = useMedications()
  const logs = useLogsForDates([today])

  if (!meds || !logs) return <PageHeader title="Hoy" showSettings />

  const doses = getDosesForDay(meds, logs, today, now)
  const summary = summarize(doses)
  const urgent = doses.filter((d) => d.status === 'due' || d.status === 'late')
  const hasMeds = meds.some((m) => m.active)

  return (
    <>
      <PageHeader title="Hoy" subtitle={formatLongDate(now)} showSettings />

      {!hasMeds ? (
        <EmptyState />
      ) : (
        <>
          {urgent.length > 0 && (
            <div role="alert" className="mb-6 flex items-start gap-3 rounded-3xl border-[3px] border-warning bg-warning-soft p-5 text-fg">
              <BellRingingIcon size={36} weight="fill" aria-hidden="true" className="shrink-0 text-warning" />
              <div>
                <p className="text-2xl font-bold">Es hora de tomar:</p>
                <p className="text-xl">{[...new Set(urgent.map((d) => d.medication.name))].join(', ')}</p>
              </div>
            </div>
          )}

          <Progress taken={summary.taken + summary.skipped} total={summary.total} />

          {doses.length === 0 ? (
            <p className="mt-6 rounded-3xl bg-card p-5 text-xl">Hoy no tienes medicinas programadas.</p>
          ) : (
            <div className="mt-6">
              <DoseList doses={doses} />
            </div>
          )}
        </>
      )}

      <div className="mt-8">
        <ButtonLink to="/historial" variant="secondary" icon={<CalendarBlankIcon size={28} aria-hidden="true" />}>
          Ver días anteriores
        </ButtonLink>
      </div>
    </>
  )
}

function Progress({ taken, total }: { taken: number; total: number }) {
  if (total === 0) return null
  const remaining = total - taken
  return (
    <div className="rounded-3xl bg-card p-5">
      {remaining === 0 ? (
        <p className="flex items-center gap-3 text-2xl font-bold text-success">
          <ConfettiIcon size={36} weight="fill" aria-hidden="true" />
          ¡Muy bien! Terminaste las medicinas de hoy.
        </p>
      ) : (
        <p className="text-2xl font-bold">
          Te {remaining === 1 ? 'falta' : 'faltan'} {remaining} de {total}
        </p>
      )}
      <div
        role="progressbar"
        aria-label="Medicinas registradas hoy"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={taken}
        aria-valuetext={`${taken} de ${total}`}
        className="mt-3 h-4 overflow-hidden rounded-full bg-primary-soft"
      >
        <div className="h-full rounded-full bg-success transition-[width] duration-200" style={{ width: `${(taken / total) * 100}%` }} />
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="rounded-3xl bg-card p-6 text-center">
      <p className="text-2xl font-bold">Aún no tienes medicinas</p>
      <p className="mt-2 text-xl text-muted-fg">Agrega tu primera medicina y aquí verás qué tomar cada día.</p>
      <div className="mt-6">
        <ButtonLink to="/medicinas/nueva" icon={<PlusIcon size={28} weight="bold" aria-hidden="true" />}>
          Agregar medicina
        </ButtonLink>
      </div>
    </div>
  )
}
