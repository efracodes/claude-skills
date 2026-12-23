# {{name}}

{{description}}. Corre completa en el browser, funciona sin internet y se instala como app.

**Abrir:** https://efracodes.github.io/{{id}}/

| Clara | Oscura |
|---|---|
| ![{{name}} en vista clara](docs/screenshots/light.png) | ![{{name}} en vista oscura](docs/screenshots/dark.png) |

<p align="center">
  <img src="docs/screenshots/phone-light.png" width="260" alt="{{name}} en el celular, vista clara">
  <img src="docs/screenshots/phone-dark.png" width="260" alt="{{name}} en el celular, vista oscura">
</p>

## Tus datos

Se guardan solo en tu browser, en una base de datos Postgres local ([PGlite](https://pglite.dev)). No hay cuentas ni servidor. Si borras los datos del sitio, se pierden: usa **⋯ → Exportar respaldo** para guardar una copia o pasarla a otro dispositivo.

## Desarrollo

```bash
npm install
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm test` | Pruebas de datos y respaldo |
| `npm run build` | Revisa tipos y genera `dist/` |
| `npm run test:e2e` | Pruebas en browser sobre `dist/` (necesita Chrome) |
| `npm run screenshots` | Rehace las imágenes de este README con `dist/` |

Cada push a `main` se prueba en Chromium y WebKit, y se publica si todo pasa. El diseño está en [`docs/design.md`](docs/design.md). Lo que hay en `src/base/` es [común a todas las tools](src/base/README.md).

## Licencia

[MIT](LICENSE). Las letras Outfit y DM Mono usan la [SIL Open Font License](src/base/fonts/OFL.txt).

Hecho por [efra.codes](https://efra.codes/).
