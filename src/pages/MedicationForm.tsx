import { CheckIcon, PlusIcon } from '@phosphor-icons/react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { Chip } from '../components/Chip'
import { TextAreaField, TextField } from '../components/Field'
import { PageHeader } from '../components/PageHeader'
import { useToast } from '../components/toast-context'
import { saveMedication } from '../db/actions'
import { db } from '../db/db'
import type { MedForm, Medication } from '../db/types'
import { formatTime, toDateKey, WEEKDAYS } from '../lib/dates'
import { daysLabel, FORM_OPTIONS, formLabel, timesLabel } from '../lib/labels'

const PRESET_TIMES = [
  { time: '08:00', label: 'Mañana' },
  { time: '14:00', label: 'Mediodía' },
  { time: '21:00', label: 'Noche' },
]

const QUICK_INSTRUCTIONS = ['Con comida', 'En ayunas', 'Antes de dormir', 'Con un vaso de agua']

const STEPS = ['¿Cómo se llama?', '¿Cuánto tomas?', '¿A qué hora?', 'Revisa y guarda']

/** Ruta /medicinas/nueva y /medicinas/:id/editar */
export function MedicationForm() {
  const params = useParams()
  const id = params.id ? Number(params.id) : undefined
  const existing = useLiveQuery(() => (id != null ? db.medications.get(id) : undefined), [id], null)

  if (id != null && existing === null) return <PageHeader title="Cambiar medicina" backTo="/medicinas" />
  if (id != null && !existing)
    return (
      <>
        <PageHeader title="No encontrada" backTo="/medicinas" />
        <p className="text-xl">Esta medicina ya no existe.</p>
      </>
    )
  return <Wizard key={id ?? 'nueva'} initial={existing ?? undefined} />
}

function Wizard({ initial }: { initial?: Medication }) {
  const navigate = useNavigate()
  const toast = useToast()
  const editing = initial != null

  const [step, setStep] = useState(0)
  const [name, setName] = useState(initial?.name ?? '')
  const [dose, setDose] = useState(initial?.dose ?? '')
  const [form, setForm] = useState<MedForm>(initial?.form ?? 'pastilla')
  const [times, setTimes] = useState<string[]>(initial?.times ?? [])
  const [everyDay, setEveryDay] = useState(initial ? initial.days === 'daily' : true)
  const [days, setDays] = useState<number[]>(initial && initial.days !== 'daily' ? initial.days : [])
  const [instructions, setInstructions] = useState(initial?.instructions ?? '')
  const [customTime, setCustomTime] = useState('')
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)

  const stepHeading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (step > 0) stepHeading.current?.focus()
  }, [step])

  const toggleTime = (t: string) => setTimes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t].sort()))
  const toggleDay = (d: number) => setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))

  function validate(): string | undefined {
    if (step === 0 && !name.trim()) return 'Escribe el nombre de la medicina.'
    if (step === 2 && times.length === 0) return 'Elige al menos una hora.'
    if (step === 2 && !everyDay && days.length === 0) return 'Elige al menos un día de la semana.'
  }

  function next() {
    const problem = validate()
    setError(problem)
    if (!problem) setStep((s) => s + 1)
  }

  function back() {
    setError(undefined)
    if (step === 0) navigate(-1)
    else setStep((s) => s - 1)
  }

  async function save() {
    setSaving(true)
    const med: Medication = {
      ...(initial ?? { active: true, createdAt: Date.now(), startDate: toDateKey(new Date()) }),
      name,
      dose,
      form,
      times,
      days: everyDay ? 'daily' : [...days].sort(),
      instructions,
    }
    const savedId = await saveMedication(med)
    toast(editing ? `Cambios guardados en ${name.trim()}.` : `${name.trim()} se agregó a tus medicinas.`)
    navigate(`/medicinas/${savedId}`, { replace: true })
  }

  const customTimes = times.filter((t) => !PRESET_TIMES.some((p) => p.time === t))

  return (
    <>
      <PageHeader title={editing ? 'Cambiar medicina' : 'Agregar medicina'} backTo="/medicinas" />

      {/* Progreso */}
      <div className="mb-6">
        <p className="text-lg font-semibold text-muted-fg">
          Paso {step + 1} de {STEPS.length}
        </p>
        <div className="mt-2 grid grid-cols-4 gap-2" aria-hidden="true">
          {STEPS.map((s, i) => (
            <div key={s} className={`h-2.5 rounded-full ${i <= step ? 'bg-primary' : 'bg-line'}`} />
          ))}
        </div>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          if (step < STEPS.length - 1) next()
          else void save()
        }}
        className="flex flex-col gap-6"
      >
        <h2 ref={stepHeading} tabIndex={-1} className="text-2xl font-bold outline-none">
          {STEPS[step]}
        </h2>

        {step === 0 && (
          <TextField
            label="Nombre de la medicina"
            hint="Como aparece en la caja. Ejemplo: Losartán"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={error}
            autoComplete="off"
            autoCapitalize="sentences"
            enterKeyHint="next"
            autoFocus
          />
        )}

        {step === 1 && (
          <>
            <TextField
              label="Cantidad o dosis (opcional)"
              hint="Ejemplo: 50 mg, 1 pastilla, 10 gotas"
              value={dose}
              onChange={(e) => setDose(e.target.value)}
              autoComplete="off"
              enterKeyHint="next"
            />
            <fieldset>
              <legend className="text-xl font-semibold">¿Qué tipo es?</legend>
              <div role="radiogroup" className="mt-3 grid grid-cols-2 gap-3">
                {FORM_OPTIONS.map((o) => (
                  <Chip key={o.value} role="radio" selected={form === o.value} onToggle={() => setForm(o.value)}>
                    {o.label}
                  </Chip>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {step === 2 && (
          <>
            <fieldset>
              <legend className="text-xl font-semibold">Toca las horas en que la tomas</legend>
              <div className="mt-3 flex flex-col gap-3">
                {PRESET_TIMES.map((p) => (
                  <Chip key={p.time} selected={times.includes(p.time)} onToggle={() => toggleTime(p.time)} className="justify-between">
                    <span>{p.label}</span>
                    <span className="font-normal">{formatTime(p.time)}</span>
                  </Chip>
                ))}
                {customTimes.map((t) => (
                  <Chip key={t} selected onToggle={() => toggleTime(t)} className="justify-between">
                    <span>Otra hora</span>
                    <span className="font-normal">{formatTime(t)}</span>
                  </Chip>
                ))}
              </div>
            </fieldset>

            <div className="rounded-3xl border-2 border-line bg-card p-4">
              <TextField label="¿Otra hora?" type="time" value={customTime} onChange={(e) => setCustomTime(e.target.value)} />
              <Button
                variant="secondary"
                size="md"
                className="mt-3 w-full"
                disabled={!customTime}
                onClick={() => {
                  if (customTime && !times.includes(customTime)) toggleTime(customTime)
                  setCustomTime('')
                }}
                icon={<PlusIcon size={24} weight="bold" aria-hidden="true" />}
              >
                Agregar esta hora
              </Button>
            </div>

            <fieldset>
              <legend className="text-xl font-semibold">¿Qué días?</legend>
              <div role="radiogroup" className="mt-3 grid grid-cols-2 gap-3">
                <Chip role="radio" selected={everyDay} onToggle={() => setEveryDay(true)}>
                  Todos los días
                </Chip>
                <Chip role="radio" selected={!everyDay} onToggle={() => setEveryDay(false)}>
                  Algunos días
                </Chip>
              </div>
              {!everyDay && (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {WEEKDAYS.map((w) => (
                    <Chip key={w.value} selected={days.includes(w.value)} onToggle={() => toggleDay(w.value)} className="px-2">
                      <span aria-hidden="true">{w.short}</span>
                      <span className="sr-only">{w.long}</span>
                    </Chip>
                  ))}
                </div>
              )}
            </fieldset>

            {error && (
              <p role="alert" className="text-lg font-semibold text-danger">
                {error}
              </p>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <TextAreaField
                label="Indicaciones (opcional)"
                hint="Por ejemplo, si se toma con comida"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="min-h-28"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK_INSTRUCTIONS.map((q) => (
                  <Chip key={q} selected={instructions === q} onToggle={() => setInstructions(instructions === q ? '' : q)}>
                    {q}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border-2 border-primary bg-card p-5 text-xl">
              <p className="text-2xl font-bold break-words">{name.trim()}</p>
              <p>{[dose.trim(), formLabel(form)].filter(Boolean).join(' · ')}</p>
              <p className="mt-2 font-semibold">{timesLabel(times)}</p>
              <p>{daysLabel(everyDay ? 'daily' : days)}</p>
              {instructions.trim() && <p className="mt-2 text-muted-fg">{instructions.trim()}</p>}
            </div>
          </>
        )}

        <div className="mt-2 flex flex-col gap-3">
          {step < STEPS.length - 1 ? (
            <Button type="submit">Siguiente</Button>
          ) : (
            <Button type="submit" variant="success" disabled={saving} icon={<CheckIcon size={28} weight="bold" aria-hidden="true" />}>
              {editing ? 'Guardar cambios' : 'Guardar medicina'}
            </Button>
          )}
          <Button variant="secondary" onClick={back}>
            {step === 0 ? 'Cancelar' : 'Atrás'}
          </Button>
        </div>
      </form>
    </>
  )
}
