import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { DoseList } from '../components/DoseList'
import { PageHeader } from '../components/PageHeader'
import { useLogsForDates, useMedications } from '../hooks/useData'
import { useNow } from '../hooks/useNow'
import { formatLongDate, fromDateKey, shiftDateKey, toDateKey } from '../lib/dates'
import { getDosesForDay, summarize } from '../lib/schedule'

export function History() {
  const now = useNow()
  const today = toDateKey(now)
  const [params, setParams] = useSearchParams()
  const requested = params.get('dia')
  const day = requested && /^\d{4}-\d{2}-\d{2}$/.test(requested) && requested <= today ? requested : shiftDateKey(today, -1)

  const meds = useMedications()
  const logs = useLogsForDates([day])

  const go = (offset: number) => setParams({ dia: shiftDateKey(day, offset) }, { replace: true })
  const doses = meds && logs ? getDosesForDay(meds, logs, day, now) : []
  const s = summarize(doses)

  return (
    <>
      <PageHeader title="Días anteriores" subtitle={formatLongDate(fromDateKey(day))} backTo="/" />

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" size="md" onClick={() => go(-1)} icon={<CaretLeftIcon size={24} weight="bold" aria-hidden="true" />}>
          Día anterior
        </Button>
        <Button
          variant="secondary"
          size="md"
          onClick={() => go(1)}
          disabled={day >= today}
          className="flex-row-reverse"
          icon={<CaretRightIcon size={24} weight="bold" aria-hidden="true" />}
        >
          Día siguiente
        </Button>
      </div>

      {meds && logs && (
        <>
          <p className="mt-6 rounded-3xl bg-card p-5 text-xl font-semibold" aria-live="polite">
            {s.total === 0
              ? 'Ese día no había medicinas programadas.'
              : `Tomadas: ${s.taken} de ${s.total}${s.skipped ? ` · Omitidas: ${s.skipped}` : ''}`}
          </p>
          {doses.length > 0 && (
            <div className="mt-6">
              <DoseList doses={doses} />
            </div>
          )}
        </>
      )}
    </>
  )
}
