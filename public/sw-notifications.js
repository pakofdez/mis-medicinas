// Se carga dentro del service worker generado (workbox.importScripts).
// Al tocar una notificación, abre la app en la pantalla "Hoy".
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(self.registration.scope)
          return client.focus()
        }
      }
      return self.clients.openWindow(self.registration.scope)
    }),
  )
})
