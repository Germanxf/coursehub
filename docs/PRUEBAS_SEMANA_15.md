# Pruebas de las sesiones 29 y 30

## Alcance

La sesión 29 entrega una imagen Docker multietapa. La sesión 30 mide solicitudes
de baja concurrencia contra la API local y agrega una notificación Socket.IO
cuando un docente crea un curso mediante `POST /v1/courses`.

La medición no es una certificación de capacidad. El script solo apunta a
`127.0.0.1`, limita la ejecución a 30 segundos, 10 conexiones simultáneas y
1.000 solicitudes, y consulta únicamente `GET /v1/`.

## Requisitos y preparación

- Node.js 22 o superior, npm y Docker Desktop con el motor Linux activo.
- Copiar `.env.example` a `.env` y sustituir `DB_PASSWORD` y `JWT_SECRET` por
  valores de práctica locales. No subir `.env` ni compartir sus valores.
- Para el stack local de Docker Compose, el contenedor usa `NODE_ENV=development`
  para que TypeORM cree el esquema de práctica. No usar `synchronize` como
  estrategia de despliegue productivo.

## Sesión 29: contenedor

Construir y arrancar la API y PostgreSQL:

```bash
docker compose up --build -d
docker compose ps
```

Comprobar el endpoint desde el equipo anfitrión:

```bash
curl http://localhost:3000/v1/
```

Ver los registros y detener el stack:

```bash
docker compose logs api
docker compose down
```

Los datos de PostgreSQL persisten en el volumen `coursehub-data`. Para eliminar
también esos datos de práctica, ejecutar `docker compose down --volumes`.

La imagen final establece `NODE_ENV=production` y contiene solo dependencias de
producción y `dist`. Para ejecutarla en producción, configurar las variables
externamente (`NODE_ENV=production`, `PORT`, `DB_HOST`, `DB_PORT`, `DB_NAME`,
`DB_USER`, `DB_PASSWORD`, `JWT_SECRET` y `JWT_EXPIRES_IN`) y apuntar a una base
con el esquema y migraciones preparados. El Dockerfile no copia `.env` ni
incluye credenciales en las capas.

Para probar ese modo desde Windows con PostgreSQL accesible desde el anfitrión,
construir y ejecutar la imagen así:

```powershell
docker build -t coursehub-api .
docker run --rm --env-file .env -e NODE_ENV=production -e DB_HOST=host.docker.internal -p 3000:3000 coursehub-api
```

En Linux, sustituir `host.docker.internal` por el hostname/IP accesible de la
base de datos; según la configuración de Docker puede requerirse
`--add-host=host.docker.internal:host-gateway`. La base debe tener el esquema
creado antes de iniciar la API en producción.

## Sesión 30: medición acotada

Con la API accesible en `localhost:3000`, ejecutar:

```bash
npm run load:test
```

La salida JSON informa duración, concurrencia, solicitudes, errores, códigos
HTTP y latencias p50/p95/máxima. Una corrida tiene sentido solo si se anotan
máquina, configuración, endpoint y condiciones de ejecución. Para una prueba
más corta se puede definir `LOAD_DURATION_SECONDS=5`; los límites máximos están
validados por el script.

## Sesión 30: notificación en tiempo real

El gateway Socket.IO escucha en `/courses`. Al crear un curso con rol docente,
emite `course.created` con `{ "id", "title", "level" }`; no incluye campos de
usuario ni secretos. La autorización se conserva en `POST /v1/courses` y el
evento solo se emite después de persistir correctamente.

1. Arrancar la API y conectarse con un cliente Socket.IO a
   `http://localhost:3000/courses`.
2. Suscribirse al evento `course.created`.
3. En Postman, enviar `POST http://localhost:3000/v1/courses` con un Bearer JWT
   de un usuario `teacher` y un cuerpo válido, por ejemplo:

   ```json
   { "title": "WebSockets con NestJS", "level": "intermedio" }
   ```

4. Confirmar `201 Created` y que el cliente recibe el mismo `id`, `title` y
   `level`. Repetir sin token: debe responder `401` y no se debe generar evento.

Las pruebas unitarias automatizadas comprueban que el servicio emite después
del guardado y que el gateway publica solo los tres campos públicos.

## Verificación automatizada

```bash
npm test -- src/courses/course-events.gateway.spec.ts src/courses/courses.service.spec.ts
npm run lint
npm run build
```

Para adjuntar evidencia, guardar capturas de `docker compose ps`, la respuesta
de `GET /v1/`, el resumen JSON de carga y el evento recibido junto con la
respuesta `201`. No incluir tokens, contraseñas ni el archivo `.env` en las
capturas.