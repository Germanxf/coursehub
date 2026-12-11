# CourseHub API 🚀

API REST desarrollada con **NestJS**, **TypeScript**, **TypeORM** y **PostgreSQL** para la gestión integral de cursos, estudiantes y matrículas (*Enrollments*).

---

## 🏗️ Arquitectura y Estructura del Proyecto

El proyecto está modularizado en tres módulos funcionales principales registrados en `AppModule`:
- **`CoursesModule`**: Administración de cursos con filtros, ordenamiento seguro y paginación controlada.
- **`StudentsModule`**: Gestión de estudiantes con filtros, control de estado activo/inactivo y validaciones de unicidad de correo.
- **`EnrollmentsModule`**: Administración de matrículas persistentes con búsqueda textual insensible a mayúsculas (`ILIKE`), carga de relaciones (`student`, `course`), filtros combinables y paginación mediante `QueryBuilder`.

```
src/
├── app.controller.ts
├── app.module.ts                   # Registra TypeORM y módulos funcionales
├── app.service.ts
├── main.ts                         # Configuración de ValidationPipe global
├── welcome.controller.ts
├── welcome.service.ts
├── courses/
│   ├── courses.controller.ts       # Endpoint GET /courses paginado y ordenable
│   ├── courses.module.ts
│   ├── courses.service.ts          # findAndCount con skip, take y ordenamiento
│   ├── dto/
│   │   ├── create-course.dto.ts    # title y level
│   │   ├── courses-query.dto.ts    # DTO con level, page, limit, sortBy, order
│   │   └── update-couerse.dto.ts
│   └── entities/
│       └── course.entity.ts        # Campos: id, title, level
├── students/
│   ├── students.controller.ts
│   ├── students.module.ts
│   ├── students.service.ts
│   ├── dto/
│   │   ├── create-student.dto.ts
│   │   ├── get-students-filter.dto.ts
│   │   ├── update-student-status.dto.ts
│   │   └── update-student.dto.ts
│   ├── entities/
│   │   └── student.entity.ts
│   └── pipes/
│       └── parse-id.pipe.ts        # Pipe para validar enteros positivos (> 0)
└── enrollments/
    ├── enrollments.controller.ts   # Endpoints de matrículas con QueryBuilder
    ├── enrollments.module.ts
    ├── enrollments.service.ts      # QueryBuilder con :search, leftJoinAndSelect, skip/take
    ├── dto/
    │   ├── create-enrollment.dto.ts
    │   ├── enrollments-query.dto.ts # DTO con search, studentId, courseId, activeOnly, page, limit
    │   └── get-enrollments-filter.dto.ts
    └── entities/
        └── enrollment.entity.ts
```

---

## ⚙️ Requisitos y Configuración por Ambientes (Semana 7 - Etapa 2)

### 1. Requisitos Previos
- **Node.js**: v20 o superior
- **PostgreSQL**: v15 o superior
- **Gestor de paquetes**: npm o pnpm

### 2. Configuración de Variables de Entorno (`.env`)
CourseHub API centraliza toda su configuración mediante `@nestjs/config` y valida los tipos y presencia de las variables al iniciar utilizando un esquema estricto con **Joi**.

Para configurar el entorno local, copie la plantilla de ejemplo `.env.example`:
```bash
cp .env.example .env
```
> ⚠️ **ADVERTENCIA DE SEGURIDAD**: El archivo `.env` contiene credenciales locales sensibles y está ignorado en `.gitignore`. **Nunca debe compartirse, entregarse ni versionarse en el repositorio git.**

Variables requeridas en `.env`:
```dotenv
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=coursehub
DB_USER=postgres
DB_PASSWORD=replace-with-your-local-password
```

| Variable | Tipo / Valores | Descripción |
| :--- | :--- | :--- |
| `NODE_ENV` | `development` \| `test` \| `production` | Ambiente de ejecución (controla sincronización de BD) |
| `PORT` | Número (Puerto válido) | Puerto HTTP en el que escuchará el servidor NestJS |
| `DB_HOST` | Cadena (Requerido) | Host del servidor PostgreSQL |
| `DB_PORT` | Número (Puerto válido) | Puerto del servidor PostgreSQL (por defecto `5432`) |
| `DB_NAME` | Cadena (Requerido) | Nombre de la base de datos relacional |
| `DB_USER` | Cadena (Requerido) | Usuario de acceso a PostgreSQL |
| `DB_PASSWORD`| Cadena (Permite vacía) | Contraseña de acceso a PostgreSQL |

### 3. Comportamiento por Ambientes (`NODE_ENV`)
- **`development`**: Activa `synchronize: true` en TypeORM para permitir la evolución rápida de esquemas durante el desarrollo local y aprendizaje.
- **`production`**: Desactiva estrictamente la sincronización automática (`synchronize: false`) para proteger la integridad de los datos reales y obligar al uso de migraciones controladas.
- **Fail-Fast**: Si alguna variable obligatoria falta o no cumple el esquema (ej. puerto inválido), la aplicación se detiene inmediatamente al iniciar e informa exactamente qué variable falló.

### 4. Instalación y Ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar en modo desarrollo
npm run start:dev

# 3. Compilar bundle de producción
npm run build

# 4. Iniciar en modo producción
npm run start:prod
```

### 5. Pruebas y Calidad de Código
```bash
# Ejecutar pruebas unitarias
npm run test

# Verificación estática con linter
npm run lint
```

---

## 🔍 Semana 6: Consultas de Datos, Paginación y QueryBuilder

### 1. Parámetros de Consulta y Valores por Defecto

#### A. Cursos (`GET /courses` - `CoursesQueryDto`)
| Parámetro | Tipo | Requerido | Valor por defecto | Validaciones / Restricciones |
| :--- | :---: | :---: | :---: | :--- |
| `level` | `string` | No | `undefined` | Filtro exacto por nivel del curso. |
| `page` | `number` | No | `1` | Entero positivo `>= 1`. |
| `limit` | `number` | No | `10` | Entero positivo entre `1` y `50`. |
| `sortBy` | `string` | No | `'id'` | Lista permitida: `'id'`, `'title'`, `'level'`. |
| `order` | `string` | No | `'ASC'` | Lista permitida: `'ASC'`, `'DESC'` (insensible a mayúsculas/minúsculas). |

#### B. Matrículas (`GET /enrollments` - `EnrollmentsQueryDto`)
| Parámetro | Tipo | Requerido | Valor por defecto | Validaciones / Restricciones |
| :--- | :---: | :---: | :---: | :--- |
| `search` | `string` | No | `undefined` | Coincidencia parcial insensible a mayúsculas (`ILIKE`) en nombre de estudiante o título de curso. |
| `studentId` | `number` | No | `undefined` | Entero positivo `>= 1`. |
| `courseId` | `number` | No | `undefined` | Entero positivo `>= 1`. |
| `activeOnly` | `string` | No | `undefined` | Booleano en cadena (`'true'` / `'false'`). Si es `'true'`, filtra solo estudiantes activos. |
| `page` | `number` | No | `1` | Entero positivo `>= 1`. |
| `limit` | `number` | No | `10` | Entero positivo entre `1` y `50`. |

---

### 2. Formato del Contrato de Respuesta Paginada

Tanto `GET /courses` como `GET /enrollments` retornan una estructura uniforme con `items` y `meta`:

```json
{
  "items": [
    {
      "id": 1,
      "title": "NestJS Fundamentals",
      "level": "principiante"
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

- Si una búsqueda o filtro no produce coincidencias, la API responde con código `200 OK` y `items: []` (no `404`, pues la colección existe).
- `skip = (page - 1) * limit` asegura páginas no solapadas y consistentes.

---

### 3. Seguridad y Validación

1. **Prevención de Inyección SQL**: La búsqueda en matrículas utiliza marcadores de posición parametrizados en `SelectQueryBuilder`:
   ```ts
   qb.andWhere('(student.name ILIKE :search OR course.title ILIKE :search)', {
     search: `%${query.search.trim()}%`,
   });
   ```
   Nunca se interpola texto del cliente directamente en la consulta SQL.
2. **Lista Permitida (Allowlist) en Ordenamiento**: Solo los campos autorizados (`id`, `title`, `level`) y las direcciones (`ASC`, `DESC`) son admitidos. Cualquier otro valor es rechazado con `400 Bad Request`.
3. **Validación Global (`ValidationPipe`)**: Transforma los query strings a sus tipos reales (`number`, etc.) y rechaza parámetros fuera de rango (`page < 1`, `limit > 50`) con `400 Bad Request`.

---

## 🌐 Ejemplos de URLs de Consulta

### Ejemplo 1: Listado paginado de cursos con ordenamiento
```http
GET /courses?page=1&limit=5&sortBy=title&order=ASC
```
**Respuesta:** `200 OK`
```json
{
  "items": [
    { "id": 3, "title": "Arquitectura de Software", "level": "avanzado" },
    { "id": 1, "title": "Fundamentos de NestJS", "level": "principiante" },
    { "id": 2, "title": "TypeScript Avanzado", "level": "intermedio" }
  ],
  "meta": {
    "total": 3,
    "page": 1,
    "limit": 5,
    "totalPages": 1
  }
}
```

### Ejemplo 2: Filtrado de cursos por nivel
```http
GET /courses?level=principiante&page=1&limit=10
```
**Respuesta:** `200 OK`
```json
{
  "items": [
    { "id": 1, "title": "Fundamentos de NestJS", "level": "principiante" }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

### Ejemplo 3: Búsqueda textual y filtro activo en matrículas relacionadas
```http
GET /enrollments?search=nest&activeOnly=true&page=1&limit=5
```
**Respuesta:** `200 OK`
```json
{
  "items": [
    {
      "id": 1,
      "student": {
        "id": 1,
        "name": "Ana García",
        "email": "ana@example.com",
        "semester": 4,
        "isActive": true
      },
      "course": {
        "id": 1,
        "title": "Fundamentos de NestJS",
        "level": "principiante"
      }
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 5,
    "totalPages": 1
  }
}
```

### Ejemplo 4: Filtrado combinado de matrículas por estudiante y curso
```http
GET /enrollments?studentId=1&courseId=2
```
**Respuesta:** `200 OK`
```json
{
  "items": [
    {
      "id": 2,
      "student": {
        "id": 1,
        "name": "Ana García",
        "email": "ana@example.com",
        "semester": 4,
        "isActive": true
      },
      "course": {
        "id": 2,
        "title": "TypeScript Avanzado",
        "level": "intermedio"
      }
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

### Ejemplo 5: Petición inválida rechazada por validación
```http
GET /courses?page=0&limit=100&sortBy=invalido
```
**Respuesta:** `400 Bad Request`
```json
{
  "message": [
    "page must not be less than 1",
    "limit must not be greater than 50",
    "sortBy must be one of the following values: id, title, level"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

### Ejemplo 6: Búsqueda sin coincidencias (colección vacía)
```http
GET /enrollments?search=registroinexistente
```
**Respuesta:** `200 OK`
```json
{
  "items": [],
  "meta": {
    "total": 0,
    "page": 1,
    "limit": 10,
    "totalPages": 0
  }
}
```

---

## 📋 Tabla Completa de Endpoints de la API

| Módulo | Método | Endpoint | Descripción | Parámetros Query / Body | Código Éxito | Códigos Error |
| :--- | :---: | :--- | :--- | :--- | :---: | :---: |
| **App** | `GET` | `/` | Estado general de la API | N/A | `200 OK` | - |
| **Courses** | `GET` | `/courses` | Listar cursos paginados | Query: `level`, `page`, `limit`, `sortBy`, `order` | `200 OK` | `400` |
| **Courses** | `GET` | `/courses/:id` | Obtener curso por ID | Param: `id` | `200 OK` | `404` |
| **Courses** | `POST` | `/courses` | Crear nuevo curso | Bearer JWT y Body: `CreateCourseDto` (`title`, `level`) | `201 Created` | `400, 401` |
| **Courses** | `PATCH` | `/courses/:id` | Modificar curso | Bearer JWT, Param: `id`, Body: `UpdateCourseDto` | `200 OK` | `400, 401, 404` |
| **Courses** | `DELETE` | `/courses/:id` | Eliminar curso | Bearer JWT y Param: `id` | `200 OK` | `401, 404` |
| **Students** | `GET` | `/students` | Listar estudiantes | Query: `career`, `semester`, `isActive` | `200 OK` | `400` |
| **Students** | `GET` | `/students/:id` | Obtener estudiante por ID | Param: `id` (ParseIdPipe) | `200 OK` | `400, 404` |
| **Students** | `POST` | `/students` | Registrar estudiante | Body: `CreateStudentDto` | `201 Created` | `400, 409` |
| **Students** | `PATCH` | `/students/:id` | Actualizar estudiante | Param: `id`, Body: `UpdateStudentDto` | `200 OK` | `400, 404, 409` |
| **Students** | `PATCH` | `/students/:id/status` | Cambiar estado activo/inactivo | Param: `id`, Body: `UpdateStudentStatusDto` | `200 OK` | `400, 404` |
| **Students** | `DELETE` | `/students/:id` | Eliminar estudiante | Param: `id` (ParseIdPipe) | `200 OK` | `400, 404` |
| **Enrollments** | `POST` | `/enrollments` | Registrar matrícula | Body: `CreateEnrollmentDto` | `201 Created` | `400, 404, 409` |
| **Enrollments** | `GET` | `/enrollments` | Listar matrículas con búsqueda/relaciones | Query: `search`, `studentId`, `courseId`, `activeOnly`, `page`, `limit` | `200 OK` | `400` |
| **Enrollments** | `GET` | `/enrollments/:id` | Obtener matrícula por ID | Param: `id` (ParseIdPipe) | `200 OK` | `400, 404` |
| **Enrollments** | `GET` | `/students/:studentId/enrollments` | Matrículas de un estudiante | Param: `studentId` (ParseIdPipe) | `200 OK` | `400, 404` |
| **Enrollments** | `GET` | `/courses/:courseId/enrollments` | Matrículas de un curso | Param: `courseId` (ParseIdPipe) | `200 OK` | `400, 404` |
| **Enrollments** | `DELETE` | `/enrollments/:id` | Cancelar matrícula | Param: `id` (ParseIdPipe) | `200 OK` | `400, 404` |

---

## Lectura rápido de pruebas

Las pruebas de las sesiones 23 y 24 siguen el patrón Arrange–Act–Assert:

- `UpdateCourseUseCase` usa un repositorio simulado y cubre actualización exitosa, recurso inexistente y fallo de persistencia.
- `CoursesController` verifica la delegación del `id` y del DTO al caso de uso y la propagación de errores.
- Ejecutar `npm run test:cov` genera cobertura; se interpreta como señal de ramas no ejercitadas, no como sustituto de expectativas claras o revisión de código.

```bash
npm run test
npm test -- update-course
npm test -- courses.controller
npm run test:cov
npm run test:e2e:week13
npm run lint
```

La prueba e2e de Semana 13 crea una aplicación Nest real y envía solicitudes HTTP con Supertest. Verifica `GET /courses`, el `401` al intentar crear un curso sin token, el rechazo de un token inválido y la creación con un JWT de prueba válido. TypeORM usa `sql.js` en memoria y crea una base nueva por caso; se prueban los repositorios reales sin credenciales ni datos de PostgreSQL.

El workflow `.github/workflows/quality.yml` ejecuta `npm ci`, lint, pruebas unitarias, la suite e2e aislada y build en `push` y `pull_request`; en solicitudes de cambio revisa también las dependencias.

Los e2e anteriores en `test/*.e2e-spec.ts` requieren datos iniciales en una base local. Para CI se ejecuta específicamente `npm run test:e2e:week13`, que es reproducible en un checkout limpio.

## Etapa 3: Autorización, calidad y documentación

### Roles y reglas de acceso

La API usa los roles `student` y `teacher`. El registro público siempre asigna `student`; el cliente no puede enviar ni elegir un rol. Las lecturas de cursos permanecen públicas. Crear, actualizar o eliminar cursos, administrar estudiantes y consultar o modificar matrículas requiere un JWT con rol `teacher`. El usuario `student` no puede administrar esos recursos. No existe una relación entre una cuenta de usuario y una entidad `Student`, ni endpoints de recursos propiedad de la cuenta; por eso no hay una operación de modificación o eliminación propia que pueda limitarse por dueño.

Para bases de datos existentes, aplicar una sola vez [`database/migrations/20261129-add-user-role.sql`](database/migrations/20261129-add-user-role.sql) antes de desplegar código con `synchronize: false`. Para habilitar una cuenta docente, registrar primero la cuenta y ejecutar con acceso administrativo a PostgreSQL:

```sql
UPDATE users SET role = 'teacher' WHERE email = 'teacher@example.test';
```

No se acepta `role` en el DTO de registro. El token de acceso incluye `sub`, `email` y `role`; `RolesGuard` responde `403` cuando la operación no permite ese rol.

### Errores y API documentada

La `ValidationPipe` global rechaza propiedades no declaradas y transforma DTOs. `HttpErrorFilter` normaliza los errores HTTP; las excepciones inesperadas responden `500` sin exponer detalles internos. `TimingInterceptor` añade `X-Response-Time-Ms`. Swagger se publica en [`http://localhost:3000/docs`](http://localhost:3000/docs) en entornos distintos de producción; el contrato usa rutas versionadas bajo `/v1`, documenta JWT Bearer, DTOs, consultas y respuestas.

### Pruebas

```bash
npm test
npm run test:jest
npm run test:e2e:stage3
npm run lint
npm run build
```

Jest cubre reglas de `UsersService` usando un repositorio simulado: alta, correo duplicado y conflicto por carrera de unicidad. El E2E usa HTTP real con Supertest y TypeORM `sql.js` aislado; cubre validación inválida, registro/login, `401` sin token, `403` por rol, CRUD de cursos permitido a `teacher` y el contrato Swagger. Los informes de entrega y las evidencias generadas se conservan fuera del repositorio para su presentación por separado.

## Semana 15: Docker, carga y WebSocket

La imagen multietapa está definida en `Dockerfile`; `.dockerignore` excluye dependencias locales, configuración secreta, pruebas y evidencias. Para levantar un entorno local reproducible con PostgreSQL, configura `.env` desde `.env.example` y ejecuta `docker compose up --build -d`. Compose habilita sincronización solo para esta base local de práctica; en producción se debe configurar `NODE_ENV=production` y preparar el esquema mediante migraciones.

`npm run load:test` realiza una medición acotada de `GET /v1/` en localhost y muestra códigos HTTP y percentiles de latencia. La extensión Socket.IO escucha en `/courses` y emite `course.created` después de que un docente crea un curso autenticado. El procedimiento, límites y evidencias están en [`docs/PRUEBAS_SEMANA_15.md`](docs/PRUEBAS_SEMANA_15.md).

## Semana 16: revisión técnica y defensa

La lista de revisión, los tres riesgos priorizados y la corrección comprobada están en [`docs/REVISION_TECNICA_SEMANA_16.md`](docs/REVISION_TECNICA_SEMANA_16.md). La prueba e2e abre un cliente Socket.IO real, comprueba `course.created` después de un `201` docente y verifica que una petición no autenticada recibe `401` sin emitir evento. Ejecutar con `npm run test:e2e:stage3`.

El guion de seis pasos, las preguntas de defensa con respuestas basadas en el código y el plan alterno de demostración están en [`docs/GUIA_DEMOSTRACION_Y_DEFENSA_SEMANA_16.md`](docs/GUIA_DEMOSTRACION_Y_DEFENSA_SEMANA_16.md). En Windows, `npm run docs:week16` genera el informe Word directamente en la carpeta Descargas.

## Etapa 4: Cliente web y entrega integrada

### Inicio local único

Requisitos: Docker Desktop con Docker Compose v2 en ejecución. Desde la raíz del repositorio:

```bash
docker compose up --build -d
```

El comando inicia PostgreSQL, la API y el cliente React en contenedores. Para cerrar la solución sin borrar la base persistida: `docker compose down`. La base usa un volumen local; `docker compose down -v` elimina sus datos. Los valores por defecto de Compose son solo para desarrollo local. Se pueden personalizar copiando `.env.example` a `.env`; nunca se deben reutilizar los secretos de desarrollo en producción.

URLs locales:

| Servicio | URL |
| :--- | :--- |
| Cliente React | `http://localhost:5173` |
| API REST v1 | `http://localhost:3000/v1` |
| Swagger OpenAPI (solo fuera de producción) | `http://localhost:3000/docs` |

El cliente usa Fetch API desde [`client/src/lib/api.ts`](client/src/lib/api.ts), React Router para las pantallas y Context API para conservar el JWT y el rol en el navegador. `CORS_ORIGINS` admite una lista separada por comas. `VITE_API_URL` configura el origen de API que se incorpora al bundle web durante su construcción.

### Flujo integrado de demostración

1. Abrir el catálogo en `http://localhost:5173`; la colección y el detalle se consultan desde la API real.
2. Crear una cuenta docente desde una terminal:

```powershell
$body = @{ email = 'docente@coursehub.local'; password = 'Demo-password-2026' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri 'http://localhost:3000/v1/auth/register' -ContentType 'application/json' -Body $body
```

3. En una segunda terminal asignar el rol de docente en la base local:

```bash
docker compose exec database psql -U postgres -d coursehub -c "UPDATE users SET role = 'teacher' WHERE email = 'docente@coursehub.local';"
```

Si se personalizaron usuario o nombre de base en `.env`, sustituir `postgres` y `coursehub` en el comando. La API no permite elegir el rol en el registro público.

4. Iniciar sesión desde la navegación del cliente con esa cuenta. La sesión se conserva tras recargar la página.
5. Crear un curso con el botón `Nuevo curso`, abrir su ficha y comprobar el acceso directo. Iniciar sesión como `student` (o usar un JWT de student) oculta la acción de escritura; la API también protege la operación y devuelve `403` si se intenta sin permiso.
6. Usar `API` en la navegación para abrir Swagger. El cliente muestra validaciones `400`, sesión inválida `401`, permisos `403` y curso inexistente `404` con mensajes legibles.

### Ejecución sin contenedores

Para desarrollo separado, iniciar PostgreSQL local, configurar `.env` desde `.env.example`, ejecutar `npm ci` en la raíz y `npm run start:dev`; en `client/`, ejecutar `npm ci` y `npm run dev`. Para un bundle web dirigido a otra API, construir con `VITE_API_URL=https://<host-api>/v1` y permitir exactamente el origen del cliente en `CORS_ORIGINS`.

### Integración continua

El workflow [`.github/workflows/quality.yml`](.github/workflows/quality.yml) instala las dependencias con `npm ci`, ejecuta lint, Vitest, Jest, E2E aislado y build del backend; luego instala con `npm ci` en `client/` y ejecuta el typecheck/build de Vite. Se dispara en `push` y `pull_request` hacia `main`.

### Despliegue y responsabilidades

El Compose incluido es una demostración local aislada en `127.0.0.1`, no una publicación pública. No hay un dominio de producción ni credenciales de un proveedor de hosting configurados en este repositorio, así que no se declara una URL pública ficticia. Para producción se requiere provisionar API, PostgreSQL y cliente con HTTPS, definir `DB_*`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGINS` y `VITE_API_URL`, aplicar las migraciones antes de iniciar la API y ejecutar el workflow de CI. En producción, Swagger permanece deshabilitado por configuración.

Completar con el equipo real antes de entregar; los integrantes deben poder explicar sus cambios y tener contribuciones verificables en GitHub:

| Integrante | Responsabilidad a completar | Evidencia |
| :--- | :--- | :--- |
| [Nombre y apellido] | API NestJS, autenticación e integración de contratos | Commits / revisión técnica |
| [Nombre y apellido] | Cliente React, sesión y flujos de usuario | Commits / demostración |
| [Nombre y apellido] | Docker, PostgreSQL y configuración de despliegue | Commits / ejecución reproducible |
| [Nombre y apellido] | CI, pruebas y documentación de entrega | Commits / workflow verificado |

El informe detallado de la cuarta etapa se genera con `npm run docs:week17` en Windows y se guarda directamente en la carpeta Descargas, fuera del repositorio Git. Completar allí los nombres y adjuntar la evidencia local o URL pública cuando el equipo disponga de un despliegue.
