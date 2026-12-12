# Evidencias de verificación, Etapa 3

Ejecución final en Windows después de aplicar actualizaciones compatibles de dependencias transitivas.

## Vitest: `npm test`

```text
Test Files  11 passed (11)
Tests       42 passed (42)
```

## Jest: `npm run test:jest`

```text
Test Suites  1 passed, 1 total
Tests        3 passed, 3 total
```

## E2E HTTP/OpenAPI: `npm run test:e2e:stage3`

```text
Test Files  1 passed (1)
Tests       8 passed (8)
```

Incluye validación inválida, registro/login, petición protegida sin token, rechazo por rol, CRUD de cursos con rol teacher y verificación del contrato OpenAPI.

## Lint y compilación

```text
npm run lint   -> finalizó sin errores de oxlint
npm run build  -> nest build finalizó correctamente
```

## Auditoría de dependencias de producción

```text
npm audit --omit=dev --audit-level=high
found 0 vulnerabilities
```

La auditoría completa aún informa vulnerabilidades en herramientas de desarrollo; su arreglo automático requeriría downgrades incompatibles, por lo que no se aplicó `--force`.
