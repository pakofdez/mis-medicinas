import { describe, expect, it } from 'vitest'
import type { Medication } from '../db/types'
import { formatTime } from './dates'
import { buildIcs } from './ics'

const base: Medication = {
  id: 7,
  name: 'Losartán',
  dose: '50 mg',
  form: 'pastilla',
  instructions: 'Con comida, sin alcohol',
  times: ['08:00', '21:30'],
  days: 'daily',
  startDate: '2026-12-14',
  active: true,
  createdAt: 0,
}

describe('buildIcs', () => {
  it('crea un evento con alarma por horario', () => {
    const ics = buildIcs([base], new Date(Date.UTC(2026, 11, 14, 12)))
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(2)
    expect(ics).toContain('DTSTART:20261214T080000')
    expect(ics).toContain('DTSTART:20261214T213000')
    expect(ics).toContain('RRULE:FREQ=DAILY')
    expect(ics).toContain('SUMMARY:Tomar Losartán 50 mg')
    expect(ics).toContain('DESCRIPTION:Con comida\\, sin alcohol')
    expect(ics).toContain('DTSTAMP:20261214T120000Z')
  })

  it('usa BYDAY y UNTIL para días específicos', () => {
    const ics = buildIcs([{ ...base, times: ['08:00'], days: [1, 3, 5], endDate: '2027-01-31' }])
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR;UNTIL=20270131T235959')
  })

  it('omite medicinas suspendidas', () => {
    expect(buildIcs([{ ...base, active: false }])).not.toContain('BEGIN:VEVENT')
  })

  it('pliega líneas largas a 75 octetos', () => {
    const ics = buildIcs([{ ...base, instructions: 'á'.repeat(100) }])
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  })
})

describe('formatTime', () => {
  it('muestra la hora en formato de 12 horas en español', () => {
    expect(formatTime('08:00')).toMatch(/^8:00 a\.\s?m\.$/)
    expect(formatTime('21:30')).toMatch(/^9:30 p\.\s?m\.$/)
  })
})
