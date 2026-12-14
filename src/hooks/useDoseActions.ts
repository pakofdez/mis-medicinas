import { db } from '../db/db'
import { recordDose, removeDoseLog } from '../db/actions'
import type { DoseLog, LogStatus } from '../db/types'
import { useToast } from '../components/toast-context'
import { formatClock } from '../lib/dates'
import type { Dose } from '../lib/schedule'

/** Acciones sobre una toma con mensaje y opción de "Deshacer". */
export function useDoseActions() {
  const toast = useToast()

  async function mark(dose: Dose, status: LogStatus) {
    const previous: DoseLog | undefined = dose.log
    const id = await recordDose(dose.medication.id, dose.date, dose.time, status)
    const name = dose.medication.name
    const message =
      status === 'taken' ? `${name}: tomada a las ${formatClock(Date.now())}` : `${name}: marcada como omitida`
    toast(message, {
      tone: status === 'taken' ? 'success' : 'info',
      onUndo: async () => {
        if (previous) await db.doseLogs.put(previous)
        else await removeDoseLog(id)
      },
    })
  }

  async function clear(dose: Dose) {
    if (!dose.log?.id) return
    const previous = dose.log
    await removeDoseLog(previous.id!)
    toast(`${dose.medication.name}: registro quitado`, {
      tone: 'info',
      onUndo: () => void db.doseLogs.put(previous),
    })
  }

  return {
    take: (d: Dose) => mark(d, 'taken'),
    skip: (d: Dose) => mark(d, 'skipped'),
    clear,
  }
}
