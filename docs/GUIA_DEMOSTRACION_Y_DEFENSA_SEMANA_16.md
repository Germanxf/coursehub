# Demostración y defensa técnica

## Preparación

1. Instalar dependencias con `npm ci` y configurar `.env` local desde
   `.env.example`; no mostrar ni compartir contraseñas o JWT.
2. Para la demo con PostgreSQL, iniciar la base local y la API con
   `npm run start:dev`. Como alternativa reproducible, usar
   `docker compose up --build -d` cuando el motor Docker esté activo.
3. Confirmar `GET http://localhost:3000/v1/` y abrir
   `http://localhost:3000/docs` en desarrollo.
4. Preparar un usuario de práctica y asignar `teacher` solo mediante el proceso
   administrativo documentado; nunca aceptar un rol enviado desde registro.
5. Ejecutar antes de presentar `npm test`, `npm run test:jest`,
   `npm run test:e2e:stage3`, `npm run lint` y `npm run build`.

## Guion recomendado

### 1. Problema, alcance y actores

CourseHub gestiona cursos, estudiantes y matrículas. Las lecturas de cursos son
públicas; una cuenta autenticada con rol `teacher` administra los recursos. La
cuenta pública recibe `student` por defecto. El proyecto conserva REST y suma
una única extensión mínima: notificación Socket.IO de curso creado.

### 2. Arquitectura: ruta, regla y persistencia

Mostrar `POST /v1/courses`: `CoursesController` valida/recibe el DTO y delega en
`CoursesService`; el servicio crea y guarda con TypeORM, y después solicita al
gateway que emita `course.created`. Contrastar con actualización: el controlador
delegada a `UpdateCourseUseCase`, que usa el contrato `COURSE_REPOSITORY` y su
adaptador TypeORM. Señalar con transparencia que creación y actualización aún
tienen límites arquitectónicos distintos; la creación acoplada es un riesgo
registrado, no una refactorización improvisada.

### 3. Seguridad y error observable

Probar `POST /v1/courses` sin Authorization: `401`. Probar con cuenta `student`:
`403`. Probar con JWT teacher: `201`. Explicar que `401` indica identidad
ausente/no válida y `403` identidad válida sin autorización suficiente. El
registro no permite elegir rol; el rol docente se asigna administrativamente.

### 4. Calidad: unitario, e2e y automatización

Mostrar la prueba e2e `broadcasts course.created to Socket.IO clients after an
authorized create`: conecta un cliente real, comprueba que el rechazo no emite,
y que el éxito emite el mismo `id`, `title` y `level` que la respuesta `201`.
Relacionarla con las pruebas unitarias del servicio/gateway. Mostrar el workflow
`.github/workflows/quality.yml`: `npm ci`, lint, Vitest, Jest, e2e y build.

### 5. Contrato y operación

Abrir Swagger `/docs` y localizar rutas `/v1`, Bearer JWT y respuestas. Enseñar
el `Dockerfile` multietapa y Compose con PostgreSQL; explicar que `.env` se
mantiene fuera de Git y de la imagen. Si el daemon está disponible, ejecutar
`docker compose up --build -d`, revisar `docker compose ps` y consultar
`/v1/`. En producción, `NODE_ENV=production` mantiene `synchronize` desactivado
y el esquema se prepara con migraciones.

### 6. Extensión, límite y siguiente mejora

Conectar un cliente Socket.IO al namespace `/courses`, escuchar
`course.created` y crear un curso con JWT teacher. El servidor emite después de
persistir y publica solo los tres campos del curso. Límite: los eventos son en
memoria, best-effort, y no se guardan ni reintentan; siguiente mejora
priorizada: decidir si se requiere entrega durable y, solo entonces, diseñar
outbox/reintentos y probar esa garantía.

## Preguntas de defensa

**¿Por qué la regla vive en un caso de uso y no en el controlador?**

El controlador representa HTTP: obtiene parámetros y DTOs. `UpdateCourseUseCase`
contiene la regla de actualización y depende de `COURSE_REPOSITORY`, no de
TypeORM. La creación todavía está en `CoursesService`; se registró como riesgo
de acoplamiento y se propone extraerla cuando tenga reglas propias que lo
justifiquen.

**¿Qué diferencia hay entre `401` y `403`?**

`401` significa que no se presentó una credencial válida. `403` significa que
la identidad sí se validó, pero su rol no está autorizado para esa operación.

**¿Qué prueba detectaría una regresión importante?**

La e2e de Socket.IO detecta que falle el montaje del gateway, el namespace, la
autorización o el payload del evento. Las e2e HTTP separadas verifican el CRUD,
`401`, `403` y OpenAPI.

**¿Cómo inicia otra persona sin recibir secretos?**

Instala dependencias, crea su `.env` local desde `.env.example` y usa sus
propios valores de práctica. Docker Compose levanta la base y API; `.env` no se
versiona ni se copia en la imagen.

**¿Cuál es el límite técnico conocido y cómo lo abordarías?**

Docker requiere una prueba en un host con daemon activo; el evento WebSocket no
es durable; y la creación conoce TypeORM directamente. Se prioriza primero
verificar el contenedor en demo, y después tomar decisiones de durabilidad o
separación de responsabilidades según requisitos reales.

## Plan alterno y evidencias

Si una conexión externa o Docker no está disponible, usar la API local, las
pruebas e2e automatizadas y una salida guardada previamente sin secretos. Las
capturas complementan, no sustituyen, la prueba del sistema. Registrar la
respuesta `201`, el evento recibido, el `401`/`403`, la ejecución del workflow y
`docker compose ps` solo si el contenedor se inició realmente. No presentar
latencias locales como garantía de producción.