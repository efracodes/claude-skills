---
name: efra-brand
description: Use when designing or changing anything visual for efra.codes - a mockup or preview of a tool, a screen, an icon, a landing page, a README image - or when asked for the efra.codes colors, fonts, logo or style - "hazme un mockup", "enséñame cómo se vería", "ponle mi branding".
---

# Marca efra.codes

Los valores salen de https://efra.codes y del kit de redes. Si aparece el brand guide oficial, manda sobre esto.

| | Valor | Uso |
|---|---|---|
| Tinta | `#1c1411` | Fondo oscuro, texto en clara |
| Crema | `#f2ece1` | Fondo claro, texto en oscura |
| Dorado | `#edb333` | Botón principal, línea bajo el título, acento en oscura |
| Rojo | `#c83b2c` | Banda de picos, cuerno del vejigante |
| Rojo oscuro | `#a92d20` | Texto de acento en clara |
| Outfit | 900 en títulos, `letter-spacing: -.035em` | Títulos y texto |
| DM Mono | 400 | Etiquetas, estados, notas, datos |

- **Vista clara y oscura, siempre.** Siguen el modo del dispositivo.
- **El dorado no es texto sobre crema**: no se lee. Ahí el acento es el rojo oscuro.
- **Vejigante:** cara crema sobre fondo oscuro, cara de tinta sobre fondo claro. En tamaño pequeño, sin ojos ni boca.
- **Esquinas de 3 px.** Sin degradados.
- **Los estados se distinguen por forma además de color.**
- **Toda tool enlaza a https://efra.codes/ y a su repo.** `credit` ya lo hace.

La fuente única es `${CLAUDE_PLUGIN_ROOT}/template/src/base/brand.css`. Léela antes de escribir estilos: trae variables para cada color (`--bg`, `--ink`, `--accent`…) y clases para lo común (`.list`, `.new`, `.primary`, `.search`, `.filters`, `.empty`, `.menu`, `.toast`). Usa esas variables y clases, y agrega solo lo que falte.

## Vista previa

La persona aprueba viendo, no leyendo. La maqueta usa la marca real, así que lo aprobado y lo construido coinciden.

1. Escribe `maqueta.html` solo con el contenido de la pantalla. `{{header}}`, `{{credit}}` y `{{mask}}` ponen el encabezado, el pie y el vejigante:

```html
<style>.app{flex:1;width:100%;max-width:760px;margin:auto}</style>
<main class="app list">
  {{header}}
  <form class="new"><input placeholder="Título del libro"><button class="primary">Prestar</button></form>
  <ul><li><button><span class="row"><b>Cien años de soledad</b></span><span class="sub">Ana, desde el 3 de diciembre</span></button></li></ul>
</main>
{{credit}}
<script>/* que los botones principales respondan */</script>
```

2. Genera la vista previa, un solo archivo con selector de clara/oscura y escritorio/celular:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/tool.mjs" preview maqueta.html vista-previa.html "Libros" tool-libros
```

3. Ábrela en clara, oscura y celular, y corrige lo que se vea mal.
4. Muéstrala con datos creíbles y también el estado vacío. Di qué decisiones tomaste tú y pregunta si la aprueba.
