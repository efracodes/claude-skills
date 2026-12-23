# Arquitectura y stack

| Pieza | Elección | Por qué |
|---|---|---|
| Lenguaje | TypeScript estricto | |
| UI | React + Vite | La opción con más soporte. LiveView necesita servidor |
| Datos | PGlite en IndexedDB | Postgres real en el browser: los mismos tipos y SQL que usará un backend Phoenix/Ash |
| Offline | `vite-plugin-pwa` | Guarda también el motor de la base y las letras, unos 16 MB |
| Estilos | CSS con variables, sin librería | `brand.css` cubre lo común |
| Pruebas | Vitest con PGlite en memoria, y Playwright | Las de datos corren sobre el mismo Postgres, sin simularlo |
| Publicación | GitHub Actions → GitHub Pages | Un repo por tool. Solo se publica si pasa en Chromium y WebKit |

## Cómo fluyen los datos

`App` lee con `useSyncExternalStore` → `src/db/store.ts` → `createLiveStore` → `src/db/repo.ts` (SQL) → `PGliteWorker` → la pestaña líder.

- **Varias pestañas, una base.** `PGliteWorker` elige una pestaña líder. `createLiveStore` avisa los cambios a las demás por `BroadcastChannel`.
- **Sin las consultas en vivo de PGlite.** Se probaron: en WebKit hacían lento el arranque y se perdían cuando se cerraba la pestaña líder.
- **El motor se carga solo en el worker.** Por eso `serve-database.ts` está separado de `database.ts`.
- **Ids en la app, no en la base.** Permiten repetir una escritura interrumpida.

## Pruebas

- Cada prueba e2e arranca su propio Postgres. Con más de 2 workers compiten por el CPU y fallan por tiempo.
- WebKit en CI tarda entre 5 y 11 segundos en abrir. Un fallo ahí puede ser real: así se encontró el de cerrar la pestaña líder.
- La prueba sin internet lleva `@chromium` y no corre en WebKit.
- Las rutas pueden tener espacios: en la terminal van siempre entre comillas.

## Backend opcional

Primero la tool completa sin servidor. El backend agrega lo que el browser no puede: sync entre dispositivos, avisos con la app cerrada, compartir. Va en otro repo, que puede ser privado, y la tool sigue funcionando sin él.
