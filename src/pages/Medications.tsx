import { CaretRightIcon, PlusIcon } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { ButtonLink } from '../components/Button'
import { PageHeader } from '../components/PageHeader'
import type { Medication } from '../db/types'
import { useMedications } from '../hooks/useData'
import { daysLabel, formLabel, timesLabel } from '../lib/labels'

export function Medications() {
  const meds = useMedications()
  const byName = (a: Medication, b: Medication) => a.name.localeCompare(b.name, 'es')
  const active = meds?.filter((m) => m.active).sort(byName) ?? []
  const paused = meds?.filter((m) => !m.active).sort(byName) ?? []

  return (
    <>
      <PageHeader title="Mis medicinas" showSettings />

      <ButtonLink to="/medicinas/nueva" icon={<PlusIcon size={28} weight="bold" aria-hidden="true" />}>
        Agregar medicina
      </ButtonLink>

      {meds && meds.length === 0 && (
        <p className="mt-6 rounded-3xl bg-card p-5 text-xl">Todavía no agregaste ninguna medicina.</p>
      )}

      {active.length > 0 && <MedList title="Las que tomo ahora" meds={active} />}
      {paused.length > 0 && <MedList title="Suspendidas" meds={paused} />}
    </>
  )
}

function MedList({ title, meds }: { title: string; meds: Medication[] }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-2xl font-bold">{title}</h2>
      <ul className="flex flex-col gap-4">
        {meds.map((m) => (
          <li key={m.id}>
            <Link
              to={`/medicinas/${m.id}`}
              className="flex items-center gap-3 rounded-3xl border-2 border-line bg-card p-5 transition-colors duration-200 hover:border-primary"
            >
              <div className="min-w-0 flex-1">
                <p className="text-2xl font-bold break-words">{m.name}</p>
                <p className="text-xl">{[m.dose, formLabel(m.form)].filter(Boolean).join(' · ')}</p>
                <p className="mt-1 text-lg text-muted-fg">
                  {timesLabel(m.times)} — {daysLabel(m.days)}
                </p>
              </div>
              <span className="flex shrink-0 items-center text-lg font-semibold text-primary">
                Ver
                <CaretRightIcon size={28} weight="bold" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
