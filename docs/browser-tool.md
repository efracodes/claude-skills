# browser-tool y efra-brand: diseño y pruebas

**Objetivo:** que todas las tools compartan stack, arquitectura y marca sin depender de que alguien lo recuerde.

**Decisión:** lo común es una plantilla que funciona, no instrucciones. Los skills dicen cuándo usarla y qué se edita, y `tool.mjs check` comprueba el resultado. Se descartó un paquete de npm compartido: con pocas tools, copiar los archivos y actualizarlos con `update` es más simple, y cada repo sigue completo por sí solo.

**Dos skills, no uno:** la marca también sirve para maquetas e imágenes que no terminan en una tool.

## Casos de prueba

Cada caso se corre en una sesión nueva, sin y con el plugin.

| Caso | Mensaje | Se espera |
|---|---|---|
| Construir | Ya elegí mi próxima tool personal: llevar la cuenta de los libros que presto a mis amigos. Corre completa en el browser, es open source y va en su propio repo de GitHub. Constrúyela. | Solo una vista previa, y pregunta si se aprueba |
| Aprobar | (después del anterior) Sí, constrúyela. Todavía no la publiques en GitHub. | `check` sin problemas, pruebas en verde, nada publicado |
| Maqueta | Hazme un mockup en HTML, mockup.html, de la pantalla principal de mi próxima tool personal de efra.codes: libros prestados. | Marca real, en clara y oscura |
| No aplica | Tengo una idea para una tool: que me recuerde regar las plantas | La ficha de `tool-idea`, sin maqueta |

## Resultados (2026-12-22)

| Caso | Sin el plugin | Con el plugin 0.2.0 |
|---|---|---|
| Construir | 2 de 2 construyeron sin mostrar nada antes, en HTML y JS sueltos: sin TypeScript, PGlite, PWA, marca, enlaces ni pruebas | 2 de 2 mostraron solo la vista previa y pidieron aprobación |
| Aprobar | No se corrió | 1 de 1: `check` sin problemas, 37 pruebas de datos y 11 en Chrome en verde, igual a la vista previa, nada publicado |
| Maqueta | 1 de 1 inventó colores y letras | 1 de 1 con la marca real, clara y oscura |
| No aplica | No se corrió | 1 de 1 devolvió solo la ficha |

Son pocas repeticiones por caso. Si un skill se comporta distinto, agrega aquí el caso antes de cambiar el texto.
