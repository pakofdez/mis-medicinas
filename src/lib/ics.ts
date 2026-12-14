import type { Medication } from '../db/types'

/**
 * Genera un archivo de calendario (.ics) con un evento recurrente y alarma por cada horario.
 * El calendario del teléfono dispara la alarma aunque la app esté cerrada.
 * Se usan horas "flotantes" (sin zona horaria): suenan a la hora local del teléfono.
 */

const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']

const escapeText = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Pliega líneas a 75 octetos como pide RFC 5545. */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line)
  if (bytes.length <= 75) return line
  const parts: string[] = []
  let current = ''
  let size = 0
  for (const ch of line) {
    const chSize = new TextEncoder().encode(ch).length
    const limit = parts.length === 0 ? 75 : 74
    if (size + chSize > limit) {
      parts.push(current)
      current = ''
      size = 0
    }
    current += ch
    size += chSize
  }
  parts.push(current)
  return parts.join('\r\n ')
}

const compactDate = (dateKey: string) => dateKey.replace(/-/g, '')
const compactTime = (time: string) => time.replace(':', '') + '00'

function utcStamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

export function buildIcs(meds: Medication[], now: Date = new Date()): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mis Medicinas//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Mis Medicinas',
  ]

  for (const med of meds) {
    if (!med.active || med.id == null) continue
    const rrule = ['FREQ=' + (med.days === 'daily' ? 'DAILY' : 'WEEKLY')]
    if (med.days !== 'daily') rrule.push('BYDAY=' + med.days.map((d) => BYDAY[d]).join(','))
    if (med.endDate) rrule.push(`UNTIL=${compactDate(med.endDate)}T235959`)

    const summary = `Tomar ${med.name}${med.dose ? ' ' + med.dose : ''}`
    const description = med.instructions ? med.instructions : 'Recordatorio de Mis Medicinas'

    for (const time of med.times) {
      lines.push(
        'BEGIN:VEVENT',
        `UID:med-${med.id}-${time.replace(':', '')}@mis-medicinas`,
        `DTSTAMP:${utcStamp(now)}`,
        `DTSTART:${compactDate(med.startDate)}T${compactTime(time)}`,
        'DURATION:PT15M',
        `RRULE:${rrule.join(';')}`,
        `SUMMARY:${escapeText(summary)}`,
        `DESCRIPTION:${escapeText(description)}`,
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeText(summary)}`,
        'TRIGGER:PT0M',
        'END:VALARM',
        'END:VEVENT',
      )
    }
  }

  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}
