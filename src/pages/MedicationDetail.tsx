import { PauseIcon, PencilSimpleIcon, PlayIcon, TrashIcon } from '@phosphor-icons/react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, ButtonLink } from '../components/Button'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import { useToast } from '../components/toast-context'
import { deleteMedication, setMedicationActive } from '../db/actions'
import { db } from '../db/db'
import { formatClock, formatFullDate, formatLongDate, formatTime, fromDateKey } from '../lib/dates'
import { daysLabel, formLabel } from '../lib/labels'

export function MedicationDetail() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const toast = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const med = useLiveQuery(() => db.medications.get(id), [id], null)
  const logs = useLiveQuery(
    async () => (await db.doseLogs.where('medicationId').equals(id).toArray()).sort((a, b) => b.takenAt - a.takenAt).slice(0, 20),
    [id],
  )

  if (med === null) return <PageHeader title="Medicina" backTo="/medicinas" />
  if (med === undefined)
    return (
      <>
        <PageHeader title="No encontrada" backTo="/medicinas" />
        <p className="text-xl">Esta medicina ya no existe.</p>
      </>
    )

  const toggleActive = async () => {
    await setMedicationActive(id, !med.active)
    toast(med.active ? `${med.name} suspendida. Ya no aparecerá en Hoy.` : `${med.name} activada de nuevo.`, {
      tone: 'info',
      onUndo: () => void setMedicationActive(id, med.active),
    })
  }

  return (
    <>
      <PageHeader title={med.name} subtitle={med.active ? undefined : 'Suspendida'} backTo="/medicinas" />

      <dl className="flex flex-col gap-4 rounded-3xl bg-card p-5 text-xl">
        <Row label="Dosis">{[med.dose, formLabel(med.form)].filter(Boolean).join(' · ')}</Row>
        <Row label="Horarios">
          <ul>
            {med.times.map((t) => (
              <li key={t} className="font-semibold">
                {formatTime(t)}
              </li>
            ))}
          </ul>
        </Row>
        <Row label="Días">{daysLabel(med.days)}</Row>
        {med.instructions && <Row label="Indicaciones">{med.instructions}</Row>}
        <Row label="Desde">{formatFullDate(fromDateKey(med.startDate))}</Row>
      </dl>

      <div className="mt-6 flex flex-col gap-3">
        <ButtonLink to={`/medicinas/${id}/editar`} icon={<PencilSimpleIcon size={28} aria-hidden="true" />}>
          Cambiar datos u horarios
        </ButtonLink>
        <Button
          variant="secondary"
          onClick={toggleActive}
          icon={med.active ? <PauseIcon size={28} aria-hidden="true" /> : <PlayIcon size={28} aria-hidden="true" />}
        >
          {med.active ? 'Dejar de tomarla (suspender)' : 'Volver a tomarla'}
        </Button>
      </div>

      <section className="mt-10">
        <h2 className="mb-3 text-2xl font-bold">Últimas tomas</h2>
        {logs && logs.length === 0 && <p className="text-xl text-muted-fg">Todavía no hay tomas registradas.</p>}
        <ul className="flex flex-col gap-3">
          {logs?.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-card p-4">
              <div>
                <p className="text-xl font-semibold">{formatLongDate(fromDateKey(l.date))}</p>
                <p className="text-lg text-muted-fg">
                  Horario {formatTime(l.scheduledTime)}
                  {l.status === 'taken' && ` · registrada ${formatClock(l.takenAt)}`}
                </p>
              </div>
              <StatusBadge status={l.status} />
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10">
        <Button variant="ghostDanger" size="md" onClick={() => setConfirmDelete(true)} icon={<TrashIcon size={24} aria-hidden="true" />}>
          Borrar esta medicina
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={`¿Borrar ${med.name}?`}
        message="Se borrará también su historial de tomas. Esto no se puede deshacer. Si solo dejaste de tomarla, mejor usa “Dejar de tomarla”."
        confirmLabel={`Borrar ${med.name}`}
        cancelLabel="Conservar"
        danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setConfirmDelete(false)
          await deleteMedication(id)
          toast(`${med.name} se borró.`, { tone: 'info' })
          navigate('/medicinas', { replace: true })
        }}
      />
    </>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-lg text-muted-fg">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  )
}
