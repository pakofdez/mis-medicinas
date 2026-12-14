export type MedForm = 'pastilla' | 'capsula' | 'gotas' | 'jarabe' | 'inyeccion' | 'crema' | 'otro'

/** 'daily' o lista de días de la semana (0 = domingo … 6 = sábado). */
export type DaysRule = 'daily' | number[]

export interface Medication {
  id?: number
  name: string
  /** Texto libre: "50 mg", "1 pastilla", "10 gotas". */
  dose: string
  form: MedForm
  instructions?: string
  /** Horas en formato "HH:mm", ordenadas. */
  times: string[]
  days: DaysRule
  /** "yyyy-MM-dd" */
  startDate: string
  endDate?: string
  active: boolean
  createdAt: number
}

export type LogStatus = 'taken' | 'skipped'

export interface DoseLog {
  id?: number
  medicationId: number
  /** "yyyy-MM-dd" del día programado. */
  date: string
  /** "HH:mm" programada. */
  scheduledTime: string
  status: LogStatus
  /** Momento real en que se registró (epoch ms). */
  takenAt: number
}

export interface DoctorNote {
  id?: number
  /** "yyyy-MM-dd" */
  date: string
  doctorName?: string
  text: string
  createdAt: number
}

export type TextSize = 'normal' | 'grande' | 'muy-grande'

export interface Settings {
  id: 'app'
  textSize: TextSize
  notificationsEnabled: boolean
}
