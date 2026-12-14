import type { DoseLog, Medication } from '../db/types'
import { atTime, shiftDateKey, toDateKey } from './dates'

/**
 * Estado de una toma:
 * - pending: aún no es hora
 * - due:     es hora (desde 15 min antes hasta 60 min después)
 * - late:    pasó más de 60 min y no se registró (solo hoy)
 * - missed:  día pasado sin registrar
 * - taken / skipped: registrada por el usuario
 */
export type DoseStatus = 'pending' | 'due' | 'late' | 'missed' | 'taken' | 'skipped'

export interface Dose {
  medication: Medication & { id: number }
  date: string
  time: string
  status: DoseStatus
  log?: DoseLog
}

export const DUE_BEFORE_MIN = 15
export const LATE_AFTER_MIN = 60

/** ¿La regla de la medicina incluye ese día? (ignora si está activa) */
export function ruleIncludesDay(med: Medication, dateKey: string): boolean {
  if (dateKey < med.startDate) return false
  if (med.endDate && dateKey > med.endDate) return false
  if (med.days === 'daily') return true
  const weekday = atTime(dateKey, '12:00').getDay()
  return med.days.includes(weekday)
}

function openStatus(dateKey: string, time: string, now: Date): DoseStatus {
  const today = toDateKey(now)
  if (dateKey < today) return 'missed'
  if (dateKey > today) return 'pending'
  const diffMin = (now.getTime() - atTime(dateKey, time).getTime()) / 60000
  if (diffMin < -DUE_BEFORE_MIN) return 'pending'
  if (diffMin <= LATE_AFTER_MIN) return 'due'
  return 'late'
}

/** Todas las tomas de un día, ordenadas por hora y nombre. */
export function getDosesForDay(
  meds: Medication[],
  logs: DoseLog[],
  dateKey: string,
  now: Date = new Date(),
): Dose[] {
  const dayLogs = logs.filter((l) => l.date === dateKey)
  const doses: Dose[] = []

  for (const med of meds) {
    if (med.id == null || !ruleIncludesDay(med, dateKey)) continue
    const medLogs = dayLogs.filter((l) => l.medicationId === med.id)
    // Una medicina suspendida solo aparece en los días en que ya tenía registros.
    if (!med.active && medLogs.length === 0) continue

    for (const time of med.times) {
      const log = medLogs.find((l) => l.scheduledTime === time)
      doses.push({
        medication: med as Medication & { id: number },
        date: dateKey,
        time,
        status: log ? log.status : openStatus(dateKey, time, now),
        log,
      })
    }
  }

  return doses.sort((a, b) => a.time.localeCompare(b.time) || a.medication.name.localeCompare(b.medication.name, 'es'))
}

export const isOpen = (s: DoseStatus) => s === 'pending' || s === 'due' || s === 'late'

export interface DaySummary {
  total: number
  taken: number
  skipped: number
  remaining: number
}

export function summarize(doses: Dose[]): DaySummary {
  const taken = doses.filter((d) => d.status === 'taken').length
  const skipped = doses.filter((d) => d.status === 'skipped').length
  return { total: doses.length, taken, skipped, remaining: doses.length - taken - skipped }
}

export interface NextReminder {
  at: Date
  doses: Dose[]
}

/** Próximo momento (hoy o mañana) con tomas sin registrar, estrictamente después de `now`. */
export function nextReminder(meds: Medication[], logs: DoseLog[], now: Date = new Date()): NextReminder | null {
  const today = toDateKey(now)
  for (const dateKey of [today, shiftDateKey(today, 1)]) {
    const upcoming = getDosesForDay(meds, logs, dateKey, now)
      .filter((d) => d.medication.active && isOpen(d.status))
      .filter((d) => atTime(d.date, d.time).getTime() > now.getTime())
    if (upcoming.length > 0) {
      const first = upcoming[0].time
      return { at: atTime(dateKey, first), doses: upcoming.filter((d) => d.time === first) }
    }
  }
  return null
}
