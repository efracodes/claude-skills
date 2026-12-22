# claude-skills

Skills de Claude Code de [EFRA.CODES](https://github.com/efracodes) para idear y construir tools personales que corren completas en el browser.

## Instalar

```bash
claude plugin marketplace add efracodes/claude-skills
claude plugin install browser-tools@efracodes
```

## Skills

| Skill | Qué hace |
|---|---|
| [`tool-idea`](plugins/browser-tools/skills/tool-idea/SKILL.md) | Convierte una idea suelta en una ficha corta: problema, datos, si cabe en el browser y qué aportaría un backend |

## Probar cambios

```bash
claude --plugin-dir ./plugins/browser-tools
```

Los casos de prueba están en [`docs/tool-idea.md`](docs/tool-idea.md).

## Licencia

[MIT](LICENSE)
