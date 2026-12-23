# Publicar

Crear el repo lo hace público, así que necesita el sí de la persona. Desde la carpeta de la tool, con `tool-libros` como ejemplo:

```bash
git add -A && git commit -m "feat: add book lending list"
gh repo create efracodes/tool-libros --public --source=. --remote=origin \
  --description "Libros que presto a mis amigos" --homepage "https://efracodes.github.io/tool-libros/"
gh api -X POST repos/efracodes/tool-libros/pages -f build_type=workflow
git push -u origin main
```

Pages se activa antes del push: si no, el primer despliegue falla.

Después:

1. Espera el CI. Si falla WebKit, busca la causa antes de alargar tiempos.
2. Abre la versión publicada, guarda algo, corta internet, recarga y comprueba que siga ahí.
3. Comprueba los enlaces a efra.codes y al repo.

## Con dominio propio

Para tools que guardan credenciales: `base: '/'` en `src/tool.ts`, y el dominio en `gh api -X PUT repos/efracodes/<id>/pages -f cname=<dominio>`. El DNS lo configura la persona.

## Actualizar una publicada

Los datos de la gente ya existen. Antes de publicar una migración, pruébala partiendo de la versión publicada: guarda datos con ella, cambia a la nueva y comprueba que sigan ahí.
