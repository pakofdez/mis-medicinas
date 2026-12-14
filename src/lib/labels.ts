import type { DaysRule, MedForm } from '../db/types'
import { formatTime, WEEKDAYS } from './dates'

export const FORM_OPTIONS: { value: MedForm; label: string }[] = [
  { value: 'pastilla', label: 'Pastilla' },
  { value: 'capsula', label: 'Cápsula' },
  { value: 'gotas', label: 'Gotas' },
  { value: 'jarabe', label: 'Jarabe' },
  { value: 'inyeccion', label: 'Inyección' },
  { value: 'crema', label: 'Crema' },
  { value: 'otro', label: 'Otro' },
]

export const formLabel = (f: MedForm) => FORM_OPTIONS.find((o) => o.value === f)?.label ?? 'Otro'

export function daysLabel(days: DaysRule): string {
  if (days === 'daily' || days.length === 7) return 'Todos los días'
  const names = WEEKDAYS.filter((w) => days.includes(w.value)).map((w) => w.long)
  if (names.length === 1) return `Solo los ${names[0]}`
  return 'Los ' + names.slice(0, -1).join(', ') + ' y ' + names[names.length - 1]
}

export const timesLabel = (times: string[]) => times.map(formatTime).join(' · ')
