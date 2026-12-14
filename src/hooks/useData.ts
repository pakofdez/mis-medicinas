import { useLiveQuery } from 'dexie-react-hooks'
import { db, DEFAULT_SETTINGS } from '../db/db'
import type { DoseLog, Medication, Settings } from '../db/types'

export function useSettings(): Settings {
  return useLiveQuery(() => db.settings.get('app'), []) ?? DEFAULT_SETTINGS
}

/** undefined mientras carga. */
export function useMedications(): Medication[] | undefined {
  return useLiveQuery(() => db.medications.toArray(), [])
}

export function useLogsForDates(dateKeys: string[]): DoseLog[] | undefined {
  const key = dateKeys.join(',')
  return useLiveQuery(() => db.doseLogs.where('date').anyOf(key.split(',')).toArray(), [key])
}
