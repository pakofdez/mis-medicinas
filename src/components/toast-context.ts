import { createContext, useContext } from 'react'

export interface ToastOptions {
  /** Si se da, muestra el botón "Deshacer". */
  onUndo?: () => void
  tone?: 'success' | 'info' | 'error'
}

export const ToastContext = createContext<(message: string, options?: ToastOptions) => void>(() => {})

export const useToast = () => useContext(ToastContext)
