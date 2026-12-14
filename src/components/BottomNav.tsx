import { CalendarCheckIcon, NotepadIcon, PillIcon, type Icon } from '@phosphor-icons/react'
import { NavLink } from 'react-router-dom'

const TABS: { to: string; label: string; icon: Icon; end?: boolean }[] = [
  { to: '/', label: 'Hoy', icon: CalendarCheckIcon, end: true },
  { to: '/medicinas', label: 'Medicinas', icon: PillIcon },
  { to: '/notas', label: 'Notas', icon: NotepadIcon },
]

export function BottomNav() {
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-line bg-card pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-3">
        {TABS.map(({ to, label, icon: TabIcon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                'relative flex min-h-[4.25rem] flex-col items-center justify-center gap-0.5 text-lg transition-colors duration-200 ' +
                (isActive
                  ? 'bg-primary-soft font-bold text-primary before:absolute before:inset-x-4 before:top-0 before:h-1.5 before:rounded-b-full before:bg-primary'
                  : 'font-medium text-muted-fg hover:text-fg')
              }
            >
              {({ isActive }) => (
                <>
                  <TabIcon size={32} weight={isActive ? 'fill' : 'regular'} aria-hidden="true" />
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
