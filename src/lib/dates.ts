import { addDays, format, parse } from 'date-fns'
import { es } from 'date-fns/locale'

export const toDateKey = (d: Date): string => format(d, 'yyyy-MM-dd')

export const fromDateKey = (key: string): Date => parse(key, 'yyyy-MM-dd', new Date())

export const shiftDateKey = (key: string, days: number): string => toDateKey(addDays(fromDateKey(key), days))

/** Fecha local del día `dateKey` a la hora "HH:mm". */
export function atTime(dateKey: string, time: string): Date {
  const d = fromDateKey(dateKey)
  const [h, m] = time.split(':').map(Number)
  d.setHours(h, m, 0, 0)
  return d
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** "Sábado 13 de diciembre" */
export const formatLongDate = (d: Date): string => capitalize(format(d, "EEEE d 'de' MMMM", { locale: es }))

/** "13 de diciembre de 2026" */
export const formatFullDate = (d: Date): string => format(d, "d 'de' MMMM 'de' yyyy", { locale: es })

/** "8:00 a. m." a partir de "08:00" */
export const formatTime = (time: string): string => format(atTime('2000-01-01', time), 'h:mm aaaa', { locale: es })

/** "8:05 a. m." a partir de un timestamp */
export const formatClock = (ms: number): string => format(new Date(ms), 'h:mm aaaa', { locale: es })

export type DayPeriod = 'manana' | 'tarde' | 'noche'

export const periodOf = (time: string): DayPeriod => {
  const h = Number(time.slice(0, 2))
  if (h < 12) return 'manana'
  if (h < 19) return 'tarde'
  return 'noche'
}

export const PERIOD_LABEL: Record<DayPeriod, string> = {
  manana: 'Mañana',
  tarde: 'Tarde',
  noche: 'Noche',
}

/** Días en orden de semana hispana (lunes primero). value = Date.getDay(). */
export const WEEKDAYS: { value: number; short: string; long: string }[] = [
  { value: 1, short: 'Lun', long: 'lunes' },
  { value: 2, short: 'Mar', long: 'martes' },
  { value: 3, short: 'Mié', long: 'miércoles' },
  { value: 4, short: 'Jue', long: 'jueves' },
  { value: 5, short: 'Vie', long: 'viernes' },
  { value: 6, short: 'Sáb', long: 'sábado' },
  { value: 0, short: 'Dom', long: 'domingo' },
]
