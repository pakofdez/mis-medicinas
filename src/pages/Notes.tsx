import { CaretRightIcon, PlusIcon, StethoscopeIcon } from '@phosphor-icons/react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { ButtonLink } from '../components/Button'
import { PageHeader } from '../components/PageHeader'
import { db } from '../db/db'
import { formatFullDate, fromDateKey } from '../lib/dates'

export function Notes() {
  const notes = useLiveQuery(async () => (await db.doctorNotes.orderBy('date').reverse().toArray()), [])

  return (
    <>
      <PageHeader title="Notas del doctor" showSettings />

      <ButtonLink to="/notas/nueva" icon={<PlusIcon size={28} weight="bold" aria-hidden="true" />}>
        Nueva nota
      </ButtonLink>

      {notes && notes.length === 0 && (
        <p className="mt-6 rounded-3xl bg-card p-5 text-xl">
          Aquí puedes guardar lo que te dijo el doctor en cada consulta, para no olvidarlo.
        </p>
      )}

      <ul className="mt-8 flex flex-col gap-4">
        {notes?.map((n) => (
          <li key={n.id}>
            <Link
              to={`/notas/${n.id}`}
              className="flex items-center gap-3 rounded-3xl border-2 border-line bg-card p-5 transition-colors duration-200 hover:border-primary"
            >
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold text-muted-fg">{formatFullDate(fromDateKey(n.date))}</p>
                {n.doctorName && (
                  <p className="flex items-center gap-2 text-xl font-bold">
                    <StethoscopeIcon size={24} aria-hidden="true" className="text-primary" />
                    {n.doctorName}
                  </p>
                )}
                <p className="mt-1 line-clamp-3 text-xl whitespace-pre-line">{n.text}</p>
              </div>
              <span className="flex shrink-0 items-center text-lg font-semibold text-primary">
                Ver
                <CaretRightIcon size={28} weight="bold" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
