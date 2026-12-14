import { describe, expect, it } from 'vitest'
import type { DoseLog, Medication } from '../db/types'
import { getDosesForDay, nextReminder, ruleIncludesDay, summarize } from './schedule'

const med = (over: Partial<Medication> = {}): Medication => ({
  id: 1,
  name: 'Losartán',
  dose: '50 mg',
  form: 'pastilla',
  times: ['08:00', '21:00'],
  days: 'daily',
  startDate: '2026-12-01',
  active: true,
  createdAt: 0,
  ...over,
})

const log = (over: Partial<DoseLog>): DoseLog => ({
  id: 1,
  medicationId: 1,
  date: '2026-12-14',
  scheduledTime: '08:00',
  status: 'taken',
  takenAt: 0,
  ...over,
})

// Lunes 14 de diciembre de 2026, hora local
const at = (h: number, m = 0) => new Date(2026, 11, 14, h, m)

describe('ruleIncludesDay', () => {
  it('respeta fecha de inicio y fin', () => {
    expect(ruleIncludesDay(med(), '2026-11-30')).toBe(false)
    expect(ruleIncludesDay(med({ endDate: '2026-12-10' }), '2026-12-11')).toBe(false)
    expect(ruleIncludesDay(med(), '2026-12-14')).toBe(true)
  })

  it('filtra por días de la semana', () => {
    const m = med({ days: [1, 3] }) // lunes y miércoles
    expect(ruleIncludesDay(m, '2026-12-14')).toBe(true) // lunes
    expect(ruleIncludesDay(m, '2026-12-15')).toBe(false) // martes
    expect(ruleIncludesDay(m, '2026-12-16')).toBe(true) // miércoles
  })
})

describe('getDosesForDay', () => {
  it('calcula pending / due / late según la hora', () => {
    const status = (now: Date) => getDosesForDay([med()], [], '2026-12-14', now)[0].status
    expect(status(at(7, 30))).toBe('pending')
    expect(status(at(7, 50))).toBe('due') // 10 min antes
    expect(status(at(8, 59))).toBe('due')
    expect(status(at(9, 30))).toBe('late')
  })

  it('usa el registro si existe y ordena por hora', () => {
    const doses = getDosesForDay([med()], [log({})], '2026-12-14', at(22))
    expect(doses.map((d) => [d.time, d.status])).toEqual([
      ['08:00', 'taken'],
      ['21:00', 'due'],
    ])
  })

  it('marca días pasados sin registro como missed y futuros como pending', () => {
    expect(getDosesForDay([med()], [], '2026-12-13', at(10))[0].status).toBe('missed')
    expect(getDosesForDay([med()], [], '2026-12-15', at(10))[0].status).toBe('pending')
  })

  it('oculta medicinas suspendidas salvo los días con registros', () => {
    const paused = med({ active: false })
    expect(getDosesForDay([paused], [], '2026-12-14', at(10))).toHaveLength(0)
    expect(getDosesForDay([paused], [log({})], '2026-12-14', at(10))).toHaveLength(2)
  })

  it('resume el día', () => {
    const doses = getDosesForDay([med()], [log({}), log({ id: 2, scheduledTime: '21:00', status: 'skipped' })], '2026-12-14', at(22))
    expect(summarize(doses)).toEqual({ total: 2, taken: 1, skipped: 1, remaining: 0 })
  })
})

describe('nextReminder', () => {
  it('devuelve la siguiente toma de hoy agrupando medicinas a la misma hora', () => {
    const meds = [med(), med({ id: 2, name: 'Metformina', times: ['21:00'] })]
    const next = nextReminder(meds, [], at(12))
    expect(next?.at).toEqual(at(21))
    expect(next?.doses.map((d) => d.medication.name)).toEqual(['Losartán', 'Metformina'])
  })

  it('pasa al día siguiente cuando ya no quedan tomas hoy', () => {
    const next = nextReminder([med()], [], at(22))
    expect(next?.at).toEqual(new Date(2026, 11, 15, 8, 0))
  })

  it('ignora tomas ya registradas', () => {
    const next = nextReminder([med({ times: ['21:00'] })], [log({ scheduledTime: '21:00' })], at(12))
    expect(next?.at).toEqual(new Date(2026, 11, 15, 21, 0))
  })

  it('devuelve null sin medicinas activas', () => {
    expect(nextReminder([med({ active: false })], [], at(12))).toBeNull()
  })
})
