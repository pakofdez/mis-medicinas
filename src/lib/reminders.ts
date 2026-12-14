/**
 * Notificaciones locales (sin servidor).
 * Limitación: solo llegan mientras la app está abierta o el navegador la mantiene viva.
 * Para alarmas fiables con el teléfono bloqueado se ofrece el archivo de calendario (ics.ts).
 */

export const notificationsSupported = (): boolean => typeof window !== 'undefined' && 'Notification' in window

export const notificationPermission = (): NotificationPermission | 'unsupported' =>
  notificationsSupported() ? Notification.permission : 'unsupported'

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!notificationsSupported()) return 'unsupported'
  if (Notification.permission !== 'default') return Notification.permission
  return Notification.requestPermission()
}

export async function showReminder(title: string, body: string, tag: string): Promise<boolean> {
  if (notificationPermission() !== 'granted') return false
  const options: NotificationOptions = {
    body,
    tag,
    icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
    badge: `${import.meta.env.BASE_URL}pwa-64x64.png`,
    requireInteraction: true,
    lang: 'es',
  }
  try {
    const reg = await navigator.serviceWorker?.getRegistration()
    if (reg) {
      await reg.showNotification(title, options)
      return true
    }
  } catch {
    // sigue con la Notification normal
  }
  try {
    new Notification(title, options)
    return true
  } catch {
    return false
  }
}
