---
name: tool-idea
description: Use when someone shares a raw idea for a tool or small app and wants it captured, even if it is one vague line - "tengo una idea para una tool", "idea para tool", "apunta esta idea", "I have an idea for a tool". Not for designing or building a tool that was already chosen.
---

# Tool idea

Convierte una idea suelta en una ficha corta que se pueda guardar y comparar con otras. Capturar una idea toma un solo mensaje: la ficha va primero, y diseñar o construir queda para después, cuando la persona elija esa idea.

## La respuesta

La respuesta completa es la ficha y, debajo, una sola pregunta.

**1. La ficha**, en un bloque de código, con estos seis campos en este orden, una línea cada uno:

```
Título:    nombre corto y concreto
Problema:  qué le pasa hoy a la persona sin esta tool
Datos:     las entidades que guardaría, separadas por comas
Browser:   sí | parcial | no, y el motivo
Backend:   qué aportaría un servidor opcional, y si alguien pagaría por ello
Siguiente: el paso más pequeño que hace avanzar la idea
```

Si la persona no dijo algo, escribe tu mejor suposición y termina la línea con `(supuesto)`. Una idea vaga también recibe su ficha completa.

**2. Una pregunta**: la que resuelve el supuesto que más cambiaría la ficha. Con la respuesta, devuelve la ficha actualizada.

Escribe los valores en el idioma de la persona. Los nombres de los campos no cambian.

## Cómo decidir `Browser`

La tool ideal corre completa en el browser: TypeScript, PGlite como base de datos y PWA, sin servidor.

| Valor | Cuándo |
|---|---|
| `sí` | Todo ocurre con la app abierta, con datos que la persona escribe o importa, o con APIs que aceptan peticiones desde el browser |
| `parcial` | Lo principal funciona así, pero una parte necesita servidor. Nombra esa parte |
| `no` | Lo principal necesita trabajar con la app cerrada, enviar emails, usar una clave secreta compartida por todos los usuarios o leer un sitio que bloquea peticiones de otros orígenes (CORS) |

**Claves:** las claves propias de cada persona pueden guardarse localmente en el browser. Solo una clave del autor, compartida por todos los usuarios, necesita servidor.

**APIs externas:** el soporte de CORS cambia entre servicios, y también entre los hosts y métodos de autenticación de un mismo servicio. Compruébalo en su documentación o con una petición de prueba antes de responder. Si no puedes comprobarlo, escribe el valor más probable, di que falta confirmar CORS y termina la línea con `(supuesto)`.

Con `no`, `Siguiente` propone una versión reducida que sí quepa en el browser, o un servicio existente que ya lo resuelva.

## Ejemplo

> idea: saber qué plantas me toca regar

```
Título:    Riego de plantas
Problema:  No recuerda cuándo regó cada planta (supuesto)
Datos:     plantas, frecuencia de riego, riegos
Browser:   parcial: el registro sí; los avisos con la app cerrada necesitan servidor
Backend:   avisos push y sync entre dispositivos; cobro poco probable (supuesto)
Siguiente: una lista ordenada por próximo riego
```

¿Te basta con abrir la app y ver qué toca hoy, o necesitas que te avise?
