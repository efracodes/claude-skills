# claude-skills

Skills de Claude Code de [efra.codes](https://efra.codes/) para idear, construir y publicar tools personales que corren completas en el browser. Todas salen de la misma plantilla, así que comparten stack, arquitectura y marca.

| Clara | Oscura |
|---|---|
| ![La tool Ideas en vista clara](docs/images/light.png) | ![La tool Ideas en vista oscura](docs/images/dark.png) |

*[Ideas](https://github.com/efracodes/tool-ideas), la primera tool.*

## Instalar

```bash
claude plugin marketplace add efracodes/claude-skills
claude plugin install browser-tools@efracodes
```

Para actualizar:

```bash
claude plugin marketplace update efracodes
claude plugin update browser-tools@efracodes
```

## Skills

| Skill | Qué hace |
|---|---|
| [`tool-idea`](plugins/browser-tools/skills/tool-idea/SKILL.md) | Convierte una idea suelta en una ficha corta: problema, datos, si cabe en el browser y qué aportaría un backend |
| [`efra-brand`](plugins/browser-tools/skills/efra-brand/SKILL.md) | Aplica la marca y arma una vista previa interactiva, para aprobarla antes de construir |
| [`browser-tool`](plugins/browser-tools/skills/browser-tool/SKILL.md) | Construye, revisa, actualiza y publica una tool desde la plantilla |

## La plantilla

[`plugins/browser-tools/template`](plugins/browser-tools/template) es una app completa: TypeScript, React, PGlite, PWA, pruebas y publicación. Lo que está en `src/base/` y la configuración es igual en todas las tools, y este comando lo mantiene así:

```bash
node plugins/browser-tools/scripts/tool.mjs new tool-libros "Libros" "Libros que presto"
node plugins/browser-tools/scripts/tool.mjs check ../tool-ideas
node plugins/browser-tools/scripts/tool.mjs update ../tool-ideas
```

Para cambiar algo en todas: cámbialo en la plantilla, corre `update` en cada tool y luego sus pruebas.

## Probar cambios

```bash
claude --plugin-dir ./plugins/browser-tools
node --test plugins/browser-tools/scripts/*.test.mjs
```

En cada push, CI crea una tool desde la plantilla y corre todas sus pruebas en Chromium y WebKit. Los casos de prueba de los skills están en [`docs/tool-idea.md`](docs/tool-idea.md) y [`docs/browser-tool.md`](docs/browser-tool.md).

## Licencia

[MIT](LICENSE). Las letras Outfit y DM Mono usan la [SIL Open Font License](plugins/browser-tools/template/src/base/fonts/OFL.txt).
