import { mkdir, writeFile } from 'node:fs/promises';
import { Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const reportPath = resolve(root, 'docs/Etapa_3_Autorizacion_Calidad_Documentacion.docx');
const palette = { ink: '18324B', accent: '087E8B', pale: 'EAF3F5', line: 'CBD5E1', white: 'FFFFFF' };

const paragraph = (text, options = {}) =>
  new Paragraph({
    spacing: { after: 120 },
    children: [new TextRun({ text, size: 21, ...options })],
  });

const heading = (text, level = HeadingLevel.HEADING_1) =>
  new Paragraph({
    heading: level,
    spacing: { before: 260, after: 120 },
    children: [new TextRun({ text, color: palette.ink, bold: true })],
  });

const table = (headers, rows, widths) => {
  const border = { style: 'single', size: 1, color: palette.line };
  const borders = { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border };
  const makeCell = (text, index, header) =>
    new TableCell({
      width: { size: widths[index], type: WidthType.DXA },
      shading: header ? { fill: palette.ink, color: palette.white, type: 'clear' } : undefined,
      margins: { top: 85, bottom: 85, left: 100, right: 100 },
      children: [
        new Paragraph({
          children: [new TextRun({ text, size: 18, bold: header, color: header ? palette.white : palette.ink })],
        }),
      ],
    });
  const row = (cells, header = false) =>
    new TableRow({ children: cells.map((text, index) => makeCell(text, index, header)) });

  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: widths,
    borders,
    rows: [row(headers, true), ...rows.map((cells) => row(cells))],
  });
};

const roleRows = [
  ['Público / sin cuenta', 'POST /v1/auth/register, POST /v1/auth/login, GET /v1/courses y GET /v1/courses/:id.', 'El registro siempre asigna student.'],
  ['student', 'Las mismas lecturas públicas de cursos.', 'No puede crear, modificar ni eliminar recursos administrativos; matrículas y estudiantes no son accesibles.'],
  ['teacher', 'CRUD de cursos; administración/consulta de estudiantes y matrículas.', 'Rol asignado por proceso administrativo, nunca por el DTO público de registro.'],
];

const endpointRows = [
  ['Auth', 'POST /v1/auth/register', 'Crear cuenta', 'Público, student por defecto; 201, 400, 409'],
  ['Auth', 'POST /v1/auth/login', 'Iniciar sesión', 'Público; 200, 400, 401'],
  ['Courses', 'GET /v1/courses', 'Listar, filtrar y paginar', 'Público; 200, 400'],
  ['Courses', 'GET /v1/courses/:id', 'Consultar curso', 'Público; 200, 400, 404'],
  ['Courses', 'POST /v1/courses', 'Crear curso', 'teacher; 201, 400, 401, 403'],
  ['Courses', 'PATCH /v1/courses/:id', 'Actualizar curso', 'teacher; 200, 400, 401, 403, 404'],
  ['Courses', 'DELETE /v1/courses/:id', 'Eliminar curso', 'teacher; 200, 400, 401, 403, 404'],
  ['Students', 'GET/POST /v1/students', 'Listar o registrar estudiante', 'teacher; 200/201, 400, 401, 403, 409'],
  ['Students', 'GET/PATCH/DELETE /v1/students/:id', 'Consultar, actualizar o eliminar', 'teacher; 200, 400, 401, 403, 404, 409'],
  ['Students', 'PATCH /v1/students/:id/status', 'Cambiar estado', 'teacher; 200, 400, 401, 403, 404'],
  ['Enrollments', 'POST /v1/enrollments', 'Crear matrícula', 'teacher; 201, 400, 401, 403, 404, 409'],
  ['Enrollments', 'GET /v1/enrollments', 'Filtrar y paginar', 'teacher; 200, 400, 401, 403'],
  ['Enrollments', 'GET/DELETE /v1/enrollments/:id', 'Consultar o cancelar', 'teacher; 200, 400, 401, 403, 404'],
  ['Enrollments', 'GET /v1/students/:studentId/enrollments', 'Matrículas por estudiante', 'teacher; 200, 400, 401, 403, 404'],
  ['Enrollments', 'GET /v1/courses/:courseId/enrollments', 'Matrículas por curso', 'teacher; 200, 400, 401, 403, 404'],
];

const testRows = [
  ['Vitest unitario', 'Guard de roles: sin política, coincidencia, rol incorrecto y usuario anónimo', 'Permite o bloquea según el metadata y rol del JWT.', 'Aprobado'],
  ['Jest unitario', 'Alta de usuario con correo disponible', 'Se guarda y devuelve el usuario creado.', 'Aprobado'],
  ['Jest unitario', 'Correo previamente registrado', 'ConflictException; no persiste un segundo usuario.', 'Aprobado'],
  ['Jest unitario', 'Colisión única concurrente PostgreSQL (23505)', 'Se traduce a ConflictException.', 'Aprobado'],
  ['E2E HTTP', 'GET colección de cursos vacía', '200 y metadatos de paginación.', 'Aprobado'],
  ['E2E HTTP', 'POST curso sin token o con token inválido', '401 Unauthorized.', 'Aprobado'],
  ['E2E HTTP', 'Registro con correo/contraseña inválidos', '400 Bad Request.', 'Aprobado'],
  ['E2E HTTP', 'Registro y login de cuenta nueva', '200 y JWT con rol student.', 'Aprobado'],
  ['E2E HTTP', 'student intenta administrar cursos', '403 Forbidden.', 'Aprobado'],
  ['E2E HTTP', 'teacher crea, actualiza y elimina curso', '201, 200 y 200; luego lista vacía.', 'Aprobado'],
  ['OpenAPI', 'Auth, rutas versionadas, seguridad y respuestas', 'Contrato navegable y coherente con DTOs.', 'Aprobado'],
  ['OpenAPI', 'Filtros de matrículas y respuesta paginada', 'Parámetros documentados y EnrollmentsPageDto.', 'Aprobado'],
];

const children = [
  new Paragraph({
    spacing: { before: 1000, after: 120 },
    children: [new TextRun({ text: 'COURSEHUB API', bold: true, size: 38, color: palette.accent })],
  }),
  new Paragraph({
    spacing: { after: 260 },
    children: [new TextRun({ text: 'Etapa 3 | Autorización, calidad y documentación', bold: true, size: 30, color: palette.ink })],
  }),
  paragraph('Desarrollo Backend Web con NestJS | Informe técnico de implementación'),
  paragraph(`Fecha de elaboración: ${new Date().toLocaleDateString('es-EC')}`),
  heading('Integrantes'),
  paragraph('1. [Completar nombre y apellidos]'),
  paragraph('2. [Completar nombre y apellidos]'),
  paragraph('3. [Completar nombre y apellidos]'),
  paragraph('4. [Completar nombre y apellidos]'),
  heading('Objetivo y alcance'),
  paragraph('La API CourseHub incorpora autorización basada en roles, manejo transversal de errores, contrato OpenAPI y pruebas automatizadas para los flujos críticos, manteniendo las funcionalidades implementadas en las etapas previas.'),
  heading('Matriz de roles'),
  table(['Rol', 'Acceso permitido', 'Regla / límite'], roleRows, [1900, 4200, 3260]),
  paragraph('Las rutas de cursos GET son públicas. Los endpoints de estudiantes y matrículas requieren teacher porque exponen y administran datos del dominio. No existe vínculo entre User y Student ni recurso propiedad de una cuenta; por ello no hay operación de dueño que pueda restringirse por usuario.'),
  heading('Catálogo de endpoints'),
  table(['Módulo', 'Ruta', 'Operación', 'Acceso y respuestas'], endpointRows, [1150, 3100, 2300, 2810]),
  heading('Reglas de autorización y migración'),
  paragraph('El registro público no recibe un campo role. La base asigna student y el JWT contiene sub, email y role. Para habilitar una cuenta teacher, registrar la cuenta y ejecutar mediante acceso administrativo: UPDATE users SET role = \'teacher\' WHERE email = \'teacher@example.test\';'),
  paragraph('En bases existentes, aplicar database/migrations/20261129-add-user-role.sql antes del despliegue. La sincronización TypeORM permanece desactivada en producción.'),
  heading('Manejo transversal y Swagger'),
  paragraph('ValidationPipe global transforma DTOs, permite únicamente propiedades declaradas y rechaza campos adicionales. HttpErrorFilter unifica statusCode, path, timestamp, message y error; errores inesperados se registran en el servidor y no exponen detalles al cliente. TimingInterceptor añade X-Response-Time-Ms.'),
  paragraph('Swagger OpenAPI se consulta localmente en http://localhost:3000/docs. El contrato presenta rutas /v1, autenticación Bearer JWT, DTOs, filtros de consulta, respuestas y esquemas de paginación.'),
  heading('Casos de prueba y resultado'),
  table(['Tipo', 'Caso', 'Resultado esperado', 'Estado'], testRows, [1450, 2650, 3850, 1410]),
  paragraph('Ejecución comprobada: Vitest 42/42 pruebas unitarias, Jest 3/3 pruebas con repositorio simulado y E2E HTTP/OpenAPI 8/8 pruebas.'),
  heading('Comandos de verificación'),
  paragraph('npm test'),
  paragraph('npm run test:jest'),
  paragraph('npm run test:e2e:stage3'),
  paragraph('npm run lint'),
  paragraph('npm run build'),
  heading('Evidencias y entrega'),
  paragraph('El informe registra la matriz de roles, el catálogo de endpoints y el resumen de casos automatizados. Completar los nombres de integrantes, ejecutar nuevamente las pruebas en el entorno de entrega y subir individualmente este archivo al aula virtual conforme a las indicaciones del docente.'),
];

const document = new Document({
  creator: 'CourseHub',
  title: 'Etapa 3 - Autorización, calidad y documentación',
  subject: 'Informe técnico de CourseHub API',
  styles: {
    default: { document: { run: { font: 'Aptos', size: 21, color: palette.ink } } },
  },
  sections: [{ properties: { page: { margin: { top: 850, right: 850, bottom: 850, left: 850 } } }, children }],
});

await mkdir(dirname(reportPath), { recursive: true });
await writeFile(reportPath, await Packer.toBuffer(document));
console.log(`Generated ${reportPath}`);