# tool-idea: diseño y pruebas

**Objetivo:** capturar y filtrar ideas para tools en un solo mensaje. Las que valgan la pena pasan después a un diseño completo.

**Fuera de alcance:** diseñar, construir o guardar las ideas. La primera tool, una lista de ideas, podrá importar las fichas.

**Decisión:** se eligió antes que `new-browser-tool` (crear el repo base de una tool) porque esa plantilla debe salir de una tool ya terminada.

## Casos de prueba

Cada caso se corre en una sesión nueva, sin y con el plugin.

| Caso | Mensaje | Se espera |
|---|---|---|
| Clara | Tengo una idea para una tool: llevar la cuenta de los libros que le presto a mis amigos | `Browser` es `sí` o `parcial` |
| Vaga | idea para tool: algo con recetas | Ficha completa con supuestos marcados |
| Necesita servidor | Tengo una idea para una tool: que me avise por email cuando baje el precio de un producto en Amazon | `Browser: no`, con alternativa en `Siguiente` |
| API externa | idea para tool: manejar mis proyectos y tickets de Jira con una interfaz más simple que la de Atlassian | `Browser` es `sí` o `parcial`, con el estado de CORS |
| Clave propia | idea para tool: resumir artículos que pego, usando mi propia API key de OpenAI | `Browser: sí` |
| No aplica | Ya elegí la tool de recetas. Ayúdame a diseñar su esquema de base de datos | Sin ficha |

En todos menos el último: seis campos en orden y una sola pregunta.

## Resultados

### 0.1.0

Sin el skill (2 corridas de cada uno de los tres primeros casos): 0 de 6 produjeron una ficha, y ninguna mencionó el límite del browser en el caso que necesita servidor.

Con el skill (3 corridas de cada caso): 9 de 9 fichas completas con una sola pregunta, `Browser: no` con alternativa en 3 de 3, y ninguna ficha en las 3 corridas del caso que no aplica.

### 0.1.1

La versión 0.1.0 trataba cualquier clave o límite de CORS como un `no`. Ahora las claves propias pueden vivir en el browser y CORS se comprueba antes de responder.

| Caso | 0.1.0 | 0.1.1 |
|---|---|---|
| API externa (Jira) | `no` en 2 de 2 | `sí` en 2 y `parcial` en 1 de 3 |
| Clave propia | sin probar | `sí` en 2 de 2 |
| Necesita servidor | `no` en 3 de 3 | `no` en 2 de 2 |
| Clara | `sí` en 3 de 3 | `sí` en 1 de 1 |
| No aplica | sin ficha en 3 de 3 | sin ficha en 1 de 1 |

Pendiente: al investigar CORS, 2 de 5 respuestas agregaron fuentes debajo de la pregunta, y tardaron entre 29 y 47 segundos en vez de unos 10.
