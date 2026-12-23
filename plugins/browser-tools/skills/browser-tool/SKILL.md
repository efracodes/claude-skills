---
name: browser-tool
description: Use when building, changing, reviewing or publishing one of the efra.codes personal tools that run in the browser (repos named tool-*) - "construye la tool de libros", "ya elegí la idea, empecemos", "agrega X a tool-ideas", "publica la tool", "actualiza las tools". Also when choosing the stack, architecture or repo setup for one. Not for capturing a raw idea; that is tool-idea.
---

# Browser tool

Todas las tools comparten stack, arquitectura y marca. Lo común no se vuelve a escribir: sale de una plantilla que ya funciona y está probada, y un comando comprueba que cada tool la siga.

```bash
TOOL="${CLAUDE_PLUGIN_ROOT}/scripts/tool.mjs"
node "$TOOL" preview maqueta.html vista-previa.html "Libros" tool-libros
node "$TOOL" new tool-libros "Libros" "Libros que presto a mis amigos"
node "$TOOL" check tool-libros
node "$TOOL" update tool-libros
```

## Construir una tool nueva

1. **Vista previa.** Con el skill `efra-brand`, haz una maqueta interactiva con datos de ejemplo, muéstrasela a la persona y termina el turno preguntando si la aprueba. Hasta que responda que sí, la maqueta es lo único que existe: ni repo, ni código.
2. **Crear.** `new` copia la plantilla: una lista que ya guarda, respalda, funciona sin internet y en varias pestañas.
3. **Adaptar** lo propio de la tool, con la prueba antes que el código. La plantilla trae `items` como ejemplo: reemplázalo.
4. **Probar.** `npm test`, `npm run build`, `npm run test:e2e`. Después compara la app real con la vista previa aprobada, en clara, oscura y celular.
5. **Screenshots.** Pon datos de ejemplo creíbles en `e2e/screenshots.ts` y corre `npm run screenshots`. El README ya los muestra.
6. **Comprobar.** `check` debe decir `Sigue la línea común.`
7. **Publicar**, cuando la persona haya aprobado hacerlo público. Pasos en [publicar.md](references/publicar.md).

Cambiar cómo se ve una tool publicada también empieza por el paso 1. Un arreglo que no cambia lo que se ve empieza por el 3.

## Dónde va cada cosa

| Lugar | Contenido | Se edita |
|---|---|---|
| `src/tool.ts` | id, nombre, descripción y ruta | Al crearla. El `id` nombra la base de datos: cambiarlo después pierde los datos de la gente |
| `src/db/` | migraciones, consultas y store de esta tool | Sí |
| `src/ui/` | pantallas y estilos que solo tiene esta tool | Sí |
| `src/backup.ts` | qué entra en el respaldo y cómo se valida | Sí |
| `e2e/app.spec.ts`, `tests/*.test.ts` | pruebas de esta tool | Sí |
| `src/base/`, `tests/base/`, `e2e/base.spec.ts`, configuración, CI, íconos | lo común | En la plantilla de `claude-skills`, y luego `update` en cada tool |

Si a la base le falta algo que servirá a otras tools, agrégalo a la plantilla. Si solo sirve a una, va en `src/ui/` o `src/db/` de esa tool.

## Reglas de datos

Evitan pérdidas que ya ocurrieron o que las pruebas detectaron:

- **Toda escritura se puede repetir.** La pestaña que maneja la base puede cerrarse a mitad de una operación, y `change` la repite en otra. Crea el id con `uuidv7()` fuera de la operación y usa `on conflict (id) do nothing`.
- **Cada tabla lleva `id uuid`, `created_at` y `updated_at`.** Con eso un respaldo sabe qué versión es más nueva, y un backend Phoenix/Ash podrá sincronizar.
- **Una migración publicada no se edita.** Se agrega otra al final.
- **Importar nunca borra.** Gana el `updated_at` más reciente.
- **Borrar ofrece deshacer** con `useToast`.
- **Lo que se escribe se guarda solo**, con `createSaver`.
- **Credenciales: dominio propio.** Las apps de `efracodes.github.io` comparten origen y una puede leer los datos de otra. Una tool que guarde claves o tokens va en su propio dominio, con `base: '/'`.

El porqué de cada pieza está en [arquitectura.md](references/arquitectura.md). Léelo antes de cambiar la plantilla o de proponer otra librería.

## Commits y PRs

Los mensajes describen el cambio y nada más: sin `Co-Authored-By` ni ninguna mención a Claude, Anthropic o IA.
