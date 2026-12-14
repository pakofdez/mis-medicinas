import { useEffect, useState } from 'react'
import { shiftDateKey, toDateKey } from '../lib/dates'
import { showReminder } from '../lib/reminders'
import { nextReminder } from '../lib/schedule'
import { useLogsForDates, useMedications } from './useData'
import { useNow } from './useNow'

const MAX_TIMEOUT = 2 ** 31 - 1

/**
 * Programa una notificación para la próxima toma pendiente.
 * Se recalcula cuando cambian las medicinas, los registros o al volver a la app.
 */
export function useReminderScheduler(enabled: boolean): void {
  const now = useNow(5 * 60_000)
  const today = toDateKey(now)
  const meds = useMedications()
  const logs = useLogsForDates([today, shiftDateKey(today, 1)])
  const [firedAt, setFiredAt] = useState(0)

  useEffect(() => {
    if (!enabled || !meds || !logs) return
    const next = nextReminder(meds, logs, new Date())
    if (!next) return

    const delay = Math.min(next.at.getTime() - Date.now(), MAX_TIMEOUT)
    const timer = setTimeout(async () => {
      const names = next.doses.map((d) => `${d.medication.name}${d.medication.dose ? ' ' + d.medication.dose : ''}`)
      await showReminder(
        next.doses.length === 1 ? 'Es hora de tu medicina' : 'Es hora de tus medicinas',
        names.join(', '),
        `dosis-${next.doses[0].date}-${next.doses[0].time}`,
      )
      setFiredAt(Date.now())
    }, Math.max(delay, 0))

    return () => clearTimeout(timer)
  }, [enabled, meds, logs, now, firedAt])
}
