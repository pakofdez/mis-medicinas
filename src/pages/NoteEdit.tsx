import { CheckIcon, TrashIcon } from '@phosphor-icons/react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { TextAreaField, TextField } from '../components/Field'
import { PageHeader } from '../components/PageHeader'
import { useToast } from '../components/toast-context'
import { deleteNote, saveNote } from '../db/actions'
import { db } from '../db/db'
import type { DoctorNote } from '../db/types'
import { toDateKey } from '../lib/dates'

/** Ruta /notas/nueva y /notas/:id */
export function NoteEdit() {
  const params = useParams()
  const id = params.id ? Number(params.id) : undefined
  const existing = useLiveQuery(() => (id != null ? db.doctorNotes.get(id) : undefined), [id], null)

  if (id != null && existing === null) return <PageHeader title="Nota" backTo="/notas" />
  if (id != null && !existing)
    return (
      <>
        <PageHeader title="No encontrada" backTo="/notas" />
        <p className="text-xl">Esta nota ya no existe.</p>
      </>
    )
  return <NoteForm key={id ?? 'nueva'} initial={existing ?? undefined} />
}

function NoteForm({ initial }: { initial?: DoctorNote }) {
  const navigate = useNavigate()
  const toast = useToast()
  const [date, setDate] = useState(() => initial?.date ?? toDateKey(new Date()))
  const [doctorName, setDoctorName] = useState(initial?.doctorName ?? '')
  const [text, setText] = useState(initial?.text ?? '')
  const [error, setError] = useState<string>()
  const [confirmDelete, setConfirmDelete] = useState(false)

  async function save() {
    if (!text.trim()) {
      setError('Escribe lo que te indicó el doctor.')
      return
    }
    await saveNote({ ...(initial ?? { createdAt: Date.now() }), date, doctorName, text })
    toast('Nota guardada.')
    navigate('/notas', { replace: true })
  }

  return (
    <>
      <PageHeader title={initial ? 'Nota del doctor' : 'Nueva nota'} backTo="/notas" />

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void save()
        }}
        className="flex flex-col gap-6"
      >
        <TextField label="Fecha de la consulta" type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
        <TextField
          label="Doctor o especialidad (opcional)"
          hint="Ejemplo: Dra. López, cardióloga"
          value={doctorName}
          onChange={(e) => setDoctorName(e.target.value)}
          autoComplete="off"
        />
        <TextAreaField
          label="¿Qué te dijo el doctor?"
          hint="Indicaciones, cambios de dosis, próxima cita…"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            if (error) setError(undefined)
          }}
          error={error}
          className="min-h-56"
        />

        <Button type="submit" variant="success" icon={<CheckIcon size={28} weight="bold" aria-hidden="true" />}>
          Guardar nota
        </Button>
      </form>

      {initial?.id != null && (
        <>
          <div className="mt-10">
            <Button variant="ghostDanger" size="md" onClick={() => setConfirmDelete(true)} icon={<TrashIcon size={24} aria-hidden="true" />}>
              Borrar esta nota
            </Button>
          </div>
          <ConfirmDialog
            open={confirmDelete}
            title="¿Borrar esta nota?"
            message="Esto no se puede deshacer."
            confirmLabel="Borrar nota"
            cancelLabel="Conservar"
            danger
            onCancel={() => setConfirmDelete(false)}
            onConfirm={async () => {
              setConfirmDelete(false)
              await deleteNote(initial.id!)
              toast('La nota se borró.', { tone: 'info' })
              navigate('/notas', { replace: true })
            }}
          />
        </>
      )}
    </>
  )
}
