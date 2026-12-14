import Dexie, { type EntityTable } from 'dexie'
import type { DoctorNote, DoseLog, Medication, Settings } from './types'

export const db = new Dexie('mis-medicinas') as Dexie & {
  medications: EntityTable<Medication, 'id'>
  doseLogs: EntityTable<DoseLog, 'id'>
  doctorNotes: EntityTable<DoctorNote, 'id'>
  settings: EntityTable<Settings, 'id'>
}

db.version(1).stores({
  medications: '++id, name, createdAt',
  doseLogs: '++id, &[medicationId+date+scheduledTime], date, medicationId',
  doctorNotes: '++id, date',
  settings: 'id',
})

export const DEFAULT_SETTINGS: Settings = {
  id: 'app',
  textSize: 'normal',
  notificationsEnabled: false,
}

/** Pide al navegador que no borre los datos si se queda sin espacio. */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage?.persisted && (await navigator.storage.persisted())) return true
    return (await navigator.storage?.persist?.()) ?? false
  } catch {
    return false
  }
}
