import { useEffect } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { BottomNav } from './components/BottomNav'
import { ToastProvider } from './components/Toast'
import { requestPersistentStorage } from './db/db'
import { useSettings } from './hooks/useData'
import { useReminderScheduler } from './hooks/useReminderScheduler'
import { History } from './pages/History'
import { MedicationDetail } from './pages/MedicationDetail'
import { MedicationForm } from './pages/MedicationForm'
import { Medications } from './pages/Medications'
import { NoteEdit } from './pages/NoteEdit'
import { Notes } from './pages/Notes'
import { Settings } from './pages/Settings'
import { Today } from './pages/Today'

function Layout() {
  const settings = useSettings()
  const { pathname } = useLocation()

  useReminderScheduler(settings.notificationsEnabled)

  useEffect(() => {
    document.documentElement.dataset.textSize = settings.textSize
  }, [settings.textSize])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-primary focus:p-3 focus:text-on-primary"
      >
        Ir al contenido
      </a>
      <main
        id="contenido"
        className="mx-auto max-w-xl px-[max(1.25rem,env(safe-area-inset-left))] pb-[calc(7rem+env(safe-area-inset-bottom))]"
      >
        <Outlet />
      </main>
      <BottomNav />
    </>
  )
}

export default function App() {
  useEffect(() => {
    void requestPersistentStorage()
  }, [])

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ToastProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Today />} />
            <Route path="historial" element={<History />} />
            <Route path="medicinas" element={<Medications />} />
            <Route path="medicinas/nueva" element={<MedicationForm />} />
            <Route path="medicinas/:id" element={<MedicationDetail />} />
            <Route path="medicinas/:id/editar" element={<MedicationForm />} />
            <Route path="notas" element={<Notes />} />
            <Route path="notas/nueva" element={<NoteEdit />} />
            <Route path="notas/:id" element={<NoteEdit />} />
            <Route path="ajustes" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  )
}
