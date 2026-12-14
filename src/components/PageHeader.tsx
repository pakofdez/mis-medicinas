import { ArrowLeftIcon, GearSixIcon } from '@phosphor-icons/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'

interface Props {
  title: string
  subtitle?: ReactNode
  /** Ruta a la que vuelve si no hay historial. Si se da, muestra "Volver". */
  backTo?: string
  /** Muestra el acceso a Ajustes (pantallas principales). */
  showSettings?: boolean
}

export function PageHeader({ title, subtitle, backTo, showSettings }: Props) {
  const navigate = useNavigate()
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Al cambiar de pantalla, el lector de pantalla anuncia el título.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [title])

  const goBack = () => {
    if (backTo == null) return
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate(backTo)
  }

  return (
    <header className="pt-[max(1rem,env(safe-area-inset-top))] pb-4">
      {(backTo != null || showSettings) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {backTo != null ? (
            <button
              type="button"
              onClick={goBack}
              className="-ml-2 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl px-2 text-lg font-semibold text-primary hover:bg-primary-soft"
            >
              <ArrowLeftIcon size={28} weight="bold" aria-hidden="true" />
              Volver
            </button>
          ) : (
            <span className="font-heading text-lg font-bold text-primary">Mis Medicinas</span>
          )}
          {showSettings && (
            <Link
              to="/ajustes"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-line px-3 text-lg font-semibold text-fg hover:bg-primary-soft"
            >
              <GearSixIcon size={26} aria-hidden="true" />
              Ajustes
            </Link>
          )}
        </div>
      )}
      <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold outline-none">
        {title}
      </h1>
      {subtitle && <div className="mt-1 text-lg text-muted-fg">{subtitle}</div>}
    </header>
  )
}
