import { db } from '../db/db'
import type { DoctorNote, DoseLog, Medication } from '../db/types'

export interface BackupFile {
  app: 'mis-medicinas'
  version: 1
  exportedAt: string
  medications: Medication[]
  doseLogs: DoseLog[]
  doctorNotes: DoctorNote[]
}

export async function exportBackup(): Promise<BackupFile> {
  const [medications, doseLogs, doctorNotes] = await Promise.all([
    db.medications.toArray(),
    db.doseLogs.toArray(),
    db.doctorNotes.toArray(),
  ])
  return { app: 'mis-medicinas', version: 1, exportedAt: new Date().toISOString(), medications, doseLogs, doctorNotes }
}

export function parseBackup(text: string): BackupFile {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('El archivo no es un respaldo válido.')
  }
  const b = data as Partial<BackupFile>
  if (
    b?.app !== 'mis-medicinas' ||
    !Array.isArray(b.medications) ||
    !Array.isArray(b.doseLogs) ||
    !Array.isArray(b.doctorNotes)
  ) {
    throw new Error('Este archivo no es un respaldo de Mis Medicinas.')
  }
  return b as BackupFile
}

/** Reemplaza todos los datos por los del respaldo (los ajustes se conservan). */
export async function restoreBackup(backup: BackupFile): Promise<void> {
  await db.transaction('rw', db.medications, db.doseLogs, db.doctorNotes, async () => {
    await Promise.all([db.medications.clear(), db.doseLogs.clear(), db.doctorNotes.clear()])
    await db.medications.bulkAdd(backup.medications)
    await db.doseLogs.bulkAdd(backup.doseLogs)
    await db.doctorNotes.bulkAdd(backup.doctorNotes)
  })
}

export function downloadFile(filename: string, content: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
