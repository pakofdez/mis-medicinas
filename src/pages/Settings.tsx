import {
  BellRingingIcon,
  BellSlashIcon,
  CalendarPlusIcon,
  DownloadSimpleIcon,
  DeviceMobileIcon,
  UploadSimpleIcon,
} from '@phosphor-icons/react'
import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Button } from '../components/Button'
import { Chip } from '../components/Chip'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { PageHeader } from '../components/PageHeader'
import { useToast } from '../components/toast-context'
import { updateSettings } from '../db/actions'
import type { TextSize } from '../db/types'
import { useMedications, useSettings } from '../hooks/useData'
import { downloadFile, exportBackup, parseBackup, restoreBackup, type BackupFile } from '../lib/backup'
import { toDateKey } from '../lib/dates'
import { buildIcs } from '../lib/ics'
import { canPromptInstall, isStandalone, promptInstall, subscribeInstall } from '../lib/install'
import { notificationPermission, requestNotificationPermission, showReminder } from '../lib/reminders'

const TEXT_SIZES: { value: TextSize; label: string; px: number }[] = [
  { value: 'normal', label: 'Normal', px: 20 },
  { value: 'grande', label: 'Grande', px: 22 },
  { value: 'muy-grande', label: 'Muy grande', px: 24 },
]

export function Settings() {
  return (
    <>
      <PageHeader title="Ajustes" backTo="/" />
      <div className="flex flex-col gap-8">
        <TextSizeSection />
        <NotificationsSection />
        <CalendarSection />
        <BackupSection />
        <InstallSection />
      </div>
    </>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl bg-card p-5">
      <h2 className="mb-3 text-2xl font-bold">{title}</h2>
      <div className="flex flex-col gap-4 text-xl">{children}</div>
    </section>
  )
}

function TextSizeSection() {
  const settings = useSettings()
  return (
    <Section title="Tamaño de la letra">
      <div role="radiogroup" aria-label="Tamaño de la letra" className="flex flex-col gap-3">
        {TEXT_SIZES.map((s) => (
          <Chip
            key={s.value}
            role="radio"
            selected={settings.textSize === s.value}
            onToggle={() => void updateSettings({ textSize: s.value })}
            className="justify-between"
          >
            <span>{s.label}</span>
            <span aria-hidden="true" style={{ fontSize: `${s.px * 1.2}px` }}>
              Aa
            </span>
          </Chip>
        ))}
      </div>
    </Section>
  )
}

function NotificationsSection() {
  const settings = useSettings()
  const toast = useToast()
  const [permission, setPermission] = useState(notificationPermission())
  const enabled = settings.notificationsEnabled && permission === 'granted'

  async function enable() {
    const result = await requestNotificationPermission()
    setPermission(result)
    if (result === 'granted') {
      await updateSettings({ notificationsEnabled: true })
      await showReminder('Avisos activados', 'Así se verán los recordatorios de tus medicinas.', 'prueba')
      toast('Avisos activados.')
    }
  }

  return (
    <Section title="Avisos">
      <p className="text-muted-fg">
        La app te avisa cuando es hora de tomar una medicina. <strong className="text-fg">Importante:</strong> los avisos
        solo llegan si la app está abierta o la usaste hace poco. Para una alarma segura aunque el teléfono esté bloqueado,
        usa también “Agregar a mi calendario”.
      </p>

      {permission === 'unsupported' && (
        <p className="rounded-2xl bg-warning-soft p-4 text-fg">
          Este navegador no permite avisos. En iPhone, primero instala la app en tu pantalla de inicio (ver abajo) y ábrela
          desde ahí.
        </p>
      )}

      {permission === 'denied' && (
        <p className="rounded-2xl bg-warning-soft p-4 text-fg">
          Los avisos están bloqueados. Para activarlos, entra a la configuración del navegador o del teléfono y permite las
          notificaciones de este sitio.
        </p>
      )}

      {enabled ? (
        <>
          <p className="flex items-center gap-2 font-semibold text-success">
            <BellRingingIcon size={28} weight="fill" aria-hidden="true" />
            Avisos activados
          </p>
          <Button variant="secondary" onClick={() => void showReminder('Aviso de prueba', 'Así se verá el recordatorio.', 'prueba')}>
            Probar un aviso
          </Button>
          <Button
            variant="ghost"
            size="md"
            onClick={() => void updateSettings({ notificationsEnabled: false })}
            icon={<BellSlashIcon size={24} aria-hidden="true" />}
          >
            Desactivar avisos
          </Button>
        </>
      ) : (
        permission !== 'unsupported' &&
        permission !== 'denied' && (
          <Button onClick={() => void enable()} icon={<BellRingingIcon size={28} aria-hidden="true" />}>
            Activar avisos
          </Button>
        )
      )}
    </Section>
  )
}

function CalendarSection() {
  const meds = useMedications()
  const active = meds?.filter((m) => m.active) ?? []
  return (
    <Section title="Alarma en el calendario">
      <p className="text-muted-fg">
        Crea alarmas en el calendario de tu teléfono para cada horario. Suenan aunque la app esté cerrada. Si cambias tus
        medicinas, vuelve a hacerlo.
      </p>
      <Button
        variant="secondary"
        disabled={active.length === 0}
        onClick={() => downloadFile('mis-medicinas.ics', buildIcs(active), 'text/calendar;charset=utf-8')}
        icon={<CalendarPlusIcon size={28} aria-hidden="true" />}
      >
        Agregar a mi calendario
      </Button>
      {active.length === 0 && <p className="text-lg text-muted-fg">Primero agrega una medicina.</p>}
    </Section>
  )
}

function BackupSection() {
  const toast = useToast()
  const fileInput = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<BackupFile | null>(null)

  async function doExport() {
    const data = await exportBackup()
    downloadFile(`mis-medicinas-respaldo-${toDateKey(new Date())}.json`, JSON.stringify(data, null, 2), 'application/json')
    toast('Respaldo descargado. Guárdalo en un lugar seguro.')
  }

  async function onFile(file: File | undefined) {
    if (!file) return
    try {
      setPending(parseBackup(await file.text()))
    } catch (e) {
      toast((e as Error).message, { tone: 'error' })
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  return (
    <Section title="Respaldo">
      <p className="text-muted-fg">
        Tus datos se guardan solo en este teléfono. Descarga un respaldo de vez en cuando para no perderlos si cambias de
        teléfono.
      </p>
      <Button variant="secondary" onClick={() => void doExport()} icon={<DownloadSimpleIcon size={28} aria-hidden="true" />}>
        Descargar respaldo
      </Button>
      <Button variant="secondary" onClick={() => fileInput.current?.click()} icon={<UploadSimpleIcon size={28} aria-hidden="true" />}>
        Recuperar un respaldo
      </Button>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => void onFile(e.target.files?.[0])}
      />
      <ConfirmDialog
        open={pending != null}
        title="¿Recuperar este respaldo?"
        message={
          pending
            ? `Tiene ${pending.medications.length} medicinas y ${pending.doctorNotes.length} notas. Reemplazará todo lo que hay ahora en la app.`
            : undefined
        }
        confirmLabel="Reemplazar con el respaldo"
        cancelLabel="No, dejar como está"
        danger
        onCancel={() => setPending(null)}
        onConfirm={async () => {
          if (!pending) return
          await restoreBackup(pending)
          setPending(null)
          toast('Respaldo recuperado.')
        }}
      />
    </Section>
  )
}

function InstallSection() {
  const canInstall = useSyncExternalStore(subscribeInstall, canPromptInstall)
  if (isStandalone()) return null

  return (
    <Section title="Poner la app en tu pantalla de inicio">
      <p className="text-muted-fg">Así la abres con un toque, como cualquier otra aplicación.</p>
      {canInstall && (
        <Button onClick={() => void promptInstall()} icon={<DeviceMobileIcon size={28} aria-hidden="true" />}>
          Instalar app
        </Button>
      )}
      <div>
        <h3 className="font-bold">En iPhone (Safari)</h3>
        <ol className="mt-1 list-decimal pl-7">
          <li>Toca el botón Compartir (cuadro con flecha hacia arriba).</li>
          <li>Elige “Agregar a pantalla de inicio”.</li>
          <li>Toca “Agregar”.</li>
        </ol>
      </div>
      <div>
        <h3 className="font-bold">En Android (Chrome)</h3>
        <ol className="mt-1 list-decimal pl-7">
          <li>Toca los tres puntos arriba a la derecha.</li>
          <li>Elige “Instalar aplicación” o “Agregar a pantalla principal”.</li>
        </ol>
      </div>
    </Section>
  )
}
