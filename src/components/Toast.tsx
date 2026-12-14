import { ArrowCounterClockwiseIcon, CheckCircleIcon, InfoIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type ToastOptions } from './toast-context'

const DURATION_MS = 8000

interface ToastState extends ToastOptions {
  id: number
  message: string
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const show = useCallback((message: string, options: ToastOptions = {}) => {
    setToast({ id: Date.now(), message, ...options })
  }, [])

  useEffect(() => {
    if (!toast) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), DURATION_MS)
    return () => clearTimeout(timer.current)
  }, [toast])

  const ToneIcon = toast?.tone === 'error' ? WarningCircleIcon : toast?.tone === 'info' ? InfoIcon : CheckCircleIcon

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* Región viva siempre presente para que los lectores de pantalla anuncien el mensaje */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 px-4"
      >
        {toast && (
          <div
            key={toast.id}
            className="pointer-events-auto mx-auto flex max-w-xl flex-wrap items-center gap-3 rounded-2xl bg-fg px-4 py-3 text-lg text-white shadow-lg"
          >
            <div className="flex min-w-[12rem] flex-1 items-center gap-3">
              <ToneIcon size={28} weight="fill" aria-hidden="true" className="shrink-0" />
              <p className="min-w-0 font-medium">{toast.message}</p>
            </div>
            {toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.()
                  setToast(null)
                }}
                className="ml-auto inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-2 rounded-xl border-2 border-white px-3 font-bold whitespace-nowrap"
              >
                <ArrowCounterClockwiseIcon size={22} weight="bold" aria-hidden="true" />
                Deshacer
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
