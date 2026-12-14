# Mis Medicinas

App web (PWA, pensada para celular) para que personas mayores de 60 años registren sus medicamentos, marquen cada toma, guarden notas del doctor y reciban recordatorios.

## Uso

```bash
npm install
npm run dev -- --host   # abre la URL "Network" en el celular (misma red wifi)
npm test                # tests de la lógica (horarios, calendario)
npm run build           # build de producción en dist/
npm run preview         # sirve el build (con service worker)
```

> Node se instaló con nvm. Si `npm` no se encuentra en una terminal nueva, ejecuta `source ~/.zshrc`.

## Cómo está hecho

- **React + Vite + TypeScript + Tailwind v4**, PWA con `vite-plugin-pwa` (funciona sin internet).
- **Datos solo en el teléfono** (IndexedDB con Dexie, `src/db/`). Sin cuentas ni servidor. Respaldo JSON desde Ajustes.
- **Recordatorios** (`src/lib/reminders.ts`, `src/hooks/useReminderScheduler.ts`): notificación local para la próxima toma; solo llega si la app está abierta o se usó hace poco. Para alarmas fiables, Ajustes → "Agregar a mi calendario" genera un `.ics` con alarmas (`src/lib/ics.ts`).
- **Lógica de horarios** pura y testeada en `src/lib/schedule.ts`.
- **Design system**: `design-system/mis-medicinas/MASTER.md` (generado con UI UX Pro Max + ajustes para mayores). Tokens en `src/index.css`.

## Pantallas

| Ruta | Pantalla |
|---|---|
| `/` | Hoy: tomas del día, "Ya la tomé", progreso |
| `/historial?dia=AAAA-MM-DD` | Días anteriores |
| `/medicinas`, `/medicinas/nueva`, `/medicinas/:id`, `/medicinas/:id/editar` | Medicinas y asistente de alta |
| `/notas`, `/notas/nueva`, `/notas/:id` | Notas del doctor |
| `/ajustes` | Tamaño de letra, avisos, calendario, respaldo, instalar |

## Para hospedarla

Al ser estática, sirve cualquier hosting con HTTPS (Netlify, Vercel, Cloudflare Pages, GitHub Pages) configurando el fallback de rutas a `index.html`. HTTPS es obligatorio para el service worker y las notificaciones.
