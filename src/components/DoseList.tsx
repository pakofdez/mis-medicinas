import { MoonIcon, SunHorizonIcon, SunIcon, type Icon } from '@phosphor-icons/react'
import { useDoseActions } from '../hooks/useDoseActions'
import { PERIOD_LABEL, periodOf, type DayPeriod } from '../lib/dates'
import type { Dose } from '../lib/schedule'
import { DoseCard } from './DoseCard'

const PERIOD_ICON: Record<DayPeriod, Icon> = { manana: SunHorizonIcon, tarde: SunIcon, noche: MoonIcon }

/** Tomas agrupadas en Mañana / Tarde / Noche. */
export function DoseList({ doses }: { doses: Dose[] }) {
  const actions = useDoseActions()
  const periods: DayPeriod[] = ['manana', 'tarde', 'noche']

  return (
    <div className="flex flex-col gap-8">
      {periods.map((p) => {
        const items = doses.filter((d) => periodOf(d.time) === p)
        if (items.length === 0) return null
        const PeriodIcon = PERIOD_ICON[p]
        return (
          <section key={p} aria-labelledby={`periodo-${p}`}>
            <h2 id={`periodo-${p}`} className="mb-3 flex items-center gap-2 text-2xl font-bold">
              <PeriodIcon size={30} aria-hidden="true" className="text-primary" />
              {PERIOD_LABEL[p]}
            </h2>
            <ul className="flex flex-col gap-4">
              {items.map((d) => (
                <li key={`${d.medication.id}-${d.time}`}>
                  <DoseCard
                    dose={d}
                    onTake={() => actions.take(d)}
                    onSkip={() => actions.skip(d)}
                    onClear={() => actions.clear(d)}
                  />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
