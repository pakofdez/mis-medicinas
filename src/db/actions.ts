import { db, DEFAULT_SETTINGS } from './db'
import type { DoctorNote, LogStatus, Medication, Settings } from './types'

/** Registra (o corrige) una toma. Devuelve el id del registro. */
export async function recordDose(
  medicationId: number,
  date: string,
  scheduledTime: string,
  status: LogStatus,
): Promise<number> {
  return db.transaction('rw', db.doseLogs, async () => {
    const existing = await db.doseLogs
      .where('[medicationId+date+scheduledTime]')
      .equals([medicationId, date, scheduledTime])
      .first()
    if (existing?.id != null) {
      await db.doseLogs.update(existing.id, { status, takenAt: Date.now() })
      return existing.id
    }
    return db.doseLogs.add({ medicationId, date, scheduledTime, status, takenAt: Date.now() }) as Promise<number>
  })
}

export async function removeDoseLog(id: number): Promise<void> {
  await db.doseLogs.delete(id)
}

export async function saveMedication(med: Medication): Promise<number> {
  const clean: Medication = {
    ...med,
    name: med.name.trim(),
    dose: med.dose.trim(),
    instructions: med.instructions?.trim() || undefined,
    times: [...new Set(med.times)].sort(),
  }
  if (clean.id != null) {
    await db.medications.put(clean)
    return clean.id
  }
  return db.medications.add(clean) as Promise<number>
}

export async function setMedicationActive(id: number, active: boolean): Promise<void> {
  await db.medications.update(id, { active })
}

/** Borra la medicina y todo su historial de tomas. */
export async function deleteMedication(id: number): Promise<void> {
  await db.transaction('rw', db.medications, db.doseLogs, async () => {
    await db.doseLogs.where('medicationId').equals(id).delete()
    await db.medications.delete(id)
  })
}

export async function saveNote(note: DoctorNote): Promise<number> {
  const clean: DoctorNote = { ...note, text: note.text.trim(), doctorName: note.doctorName?.trim() || undefined }
  if (clean.id != null) {
    await db.doctorNotes.put(clean)
    return clean.id
  }
  return db.doctorNotes.add(clean) as Promise<number>
}

export async function deleteNote(id: number): Promise<void> {
  await db.doctorNotes.delete(id)
}

export async function updateSettings(patch: Partial<Omit<Settings, 'id'>>): Promise<void> {
  const current = (await db.settings.get('app')) ?? DEFAULT_SETTINGS
  await db.settings.put({ ...current, ...patch, id: 'app' })
}
