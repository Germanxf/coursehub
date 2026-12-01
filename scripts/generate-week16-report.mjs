import { mkdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';

const outputPath = join(
  homedir(),
  'Downloads',
  'Informe_Cierre_Semana_16_CourseHub.docx',
);

const title = (text, size, color = '17324D') =>
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 120 },
    children: [new TextRun({ text, bold: true, size, color })],
  });

const heading = (text) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    keepNext: true,
    spacing: { before: 240, after: 100 },
    children: [new TextRun({ text, bold: true, color: '17324D' })],
  });

const paragraph = (text) =>
  new Paragraph({
    spacing: { after: 100, line: 280 },
    children: [new TextRun({ text, size: 20, color: '202B36' })],
  });

const bullet = (text) =>
  new Paragraph({
    bullet: { indent: 360 },
    spacing: { after: 70 },
    children: [new TextRun({ text, size: 20, color: '202B36' })],
  });

const content = [
  title('COURSEHUB API', 36, '087E8B'),
  title('Cierre técnico y defensa | Semana 16', 28),
  title('Sesiones 31 y 32: revisión, demostración y defensa', 21, '087E8B'),
  paragraph('German Fernández | 1 de diciembre de 2026'),
  paragraph('Repositorio: https://github.com/Germanxf/coursehub'),
  paragraph(
    'Referencia: https://epanchanaf.github.io/nestjs-course/semana-16/proyecto-integrador',
  ),
  heading('Objetivo'),
  paragraph(
    'Presentar y defender decisiones de arquitectura, seguridad, calidad, integración y operación con evidencia observable. El alcance se limita a revisión, refactorización comprobable, demostración y retrospectiva; no agrega funcionalidades grandes.',
  ),
  heading('Sesión 31 | Revisión integral'),
  paragraph(
    'Arquitectura: UpdateCourseUseCase depende de COURSE_REPOSITORY y su adaptador TypeORM; la creación sigue en CoursesService y conoce TypeORM y el gateway.',
  ),
  paragraph(
    'Seguridad: JwtAuthGuard y RolesGuard protegen operaciones docentes; el registro asigna student. Las rutas administrativas responden 401 sin identidad y 403 con identidad válida sin rol permitido.',
  ),
  paragraph(
    'Contrato y calidad: Swagger documenta rutas /v1, Bearer JWT, DTOs y respuestas; Vitest, Jest, e2e y el workflow de GitHub automatizan verificaciones.',
  ),
  paragraph(
    'Operación: Dockerfile multietapa, Compose, .dockerignore y variables externas. La imagen requiere demostración en un host con Docker activo; no se afirma que se construyó si el daemon no estaba disponible.',
  ),
  heading('Registro priorizado de riesgos'),
  paragraph(
    '1. Alto impacto y esfuerzo bajo: falta una ejecución observada de Docker con el daemon activo. Mitigación: construir, levantar, verificar /v1/ y guardar docker compose ps.',
  ),
  paragraph(
    '2. Impacto medio y esfuerzo bajo: el evento Socket.IO solo tenía pruebas unitarias. Seleccionado y corregido con e2e, socket.io-client, flujo autorizado y rechazo no autenticado.',
  ),
  paragraph(
    '3. Impacto medio y esfuerzo medio: CoursesService.create acopla persistencia TypeORM y emisión del gateway. Se difiere extraer un caso de uso hasta que haya reglas que justifiquen ese límite.',
  ),
  heading('Cambio seleccionado y evidencia'),
  paragraph(
    'La e2e inicia Nest en un puerto efímero, conecta un cliente al namespace /courses, envía POST sin token y confirma 401 sin evento; después registra y promueve una cuenta teacher, crea el curso con JWT y compara course.created con la respuesta 201.',
  ),
  paragraph(
    'Resultado: npm run test:e2e:stage3, 9 pruebas aprobadas. La prueba cubre montaje, conexión, autorización y payload real del gateway. Las unitarias verifican emisión tras persistir y ausencia de evento si guardar falla.',
  ),
  heading('Sesión 32 | Guion de demostración'),
  bullet(
    'Problema: CourseHub administra cursos, estudiantes y matrículas; identificar actores públicos, student y teacher.',
  ),
  bullet(
    'Arquitectura: recorrer POST /v1/courses desde CoursesController a CoursesService, TypeORM y evento; contrastar con UpdateCourseUseCase y COURSE_REPOSITORY.',
  ),
  bullet(
    'Seguridad: mostrar 401 sin token, 403 para student y 201 para teacher. El registro no permite elegir rol.',
  ),
  bullet(
    'Calidad: enseñar la e2e Socket.IO, una prueba unitaria, npm run test:e2e:stage3 y quality.yml.',
  ),
  bullet(
    'Contrato y operación: abrir Swagger /docs; explicar .env externo, Docker multietapa, Compose y synchronize desactivado en producción.',
  ),
  bullet(
    'Extensión y límites: recibir course.created; explicar que es best-effort en memoria y proponer evaluar outbox/reintentos si se requiere entrega durable.',
  ),
  heading('Preguntas y respuestas para defensa'),
  paragraph(
    '¿Por qué la regla vive en un caso de uso y no en el controlador? El controlador adapta HTTP; UpdateCourseUseCase concentra decisión y depende de COURSE_REPOSITORY. Creación conserva un acoplamiento conocido que se refactorizará si aparecen reglas que lo ameriten.',
  ),
  paragraph(
    '¿Cuál es la diferencia entre 401 y 403? 401 indica credenciales ausentes o inválidas; 403 indica identidad válida sin permiso suficiente.',
  ),
  paragraph(
    '¿Qué prueba detecta una regresión importante? La e2e Socket.IO cubre conexión y evento real; las e2e HTTP cubren 401, 403, CRUD y contrato.',
  ),
  paragraph(
    '¿Cómo inicia otra persona sin recibir secretos? Instala con npm ci, crea .env desde .env.example con valores propios y levanta el entorno local o Compose; .env no se sube ni se copia a la imagen.',
  ),
  paragraph(
    '¿Cuál es el límite y siguiente mejora? Docker requiere demo con daemon activo; Socket.IO no ofrece persistencia ni reintentos y la creación acopla adaptadores. Primero verificar operación; luego priorizar durabilidad o separación según requisitos.',
  ),
  heading('Evidencias y plan alterno'),
  paragraph(
    'Ejecutar npm test, npm run test:jest, npm run test:e2e:stage3, npm run lint y npm run build. Mostrar HTTP 201 junto al evento, y 401/403. Registrar docker compose ps solo si el contenedor se inició realmente. Si falla la red o Docker, usar la API local y resultados guardados sin secretos; las capturas complementan, no sustituyen, el sistema.',
  ),
  paragraph(
    'Fuera de alcance: entrega durable de eventos, vínculo User-Student, autorización por propiedad no implementada, migración arquitectónica grande y certificación de rendimiento de producción.',
  ),
];

const report = new Document({
  creator: 'CourseHub',
  title: 'Cierre técnico y defensa - Semana 16',
  subject: 'Sesiones 31 y 32: revisión, demostración y defensa',
  styles: {
    default: { document: { run: { font: 'Aptos', size: 20, color: '202B36' } } },
  },
  sections: [
    {
      properties: {
        page: { margin: { top: 850, right: 900, bottom: 850, left: 900 } },
      },
      children: content,
    },
  ],
});

await mkdir(join(homedir(), 'Downloads'), { recursive: true });
await writeFile(outputPath, await Packer.toBuffer(report));
console.log(`Generated ${outputPath}`);
