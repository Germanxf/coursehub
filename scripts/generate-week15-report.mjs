import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

const outputPath = join(
  homedir(),
  'Downloads',
  'Informe_Integrador_Semana_15_CourseHub.docx',
);
const colors = {
  ink: '17324D',
  teal: '087E8B',
  pale: 'EAF3F5',
  border: 'CBD5E1',
  white: 'FFFFFF',
  amber: 'FFF4D6',
  green: 'E6F4EA',
};

const body = (text, options = {}) =>
  new Paragraph({
    spacing: { after: 120, line: 280 },
    children: [new TextRun({ text, size: 21, color: colors.ink, ...options })],
  });

const heading = (text, level = HeadingLevel.HEADING_1) =>
  new Paragraph({
    heading: level,
    keepNext: true,
    spacing: { before: 240, after: 100 },
    children: [new TextRun({ text, bold: true, color: colors.ink })],
  });

const bullet = (text) =>
  new Paragraph({
    bullet: { indent: 360 },
    spacing: { after: 70 },
    children: [new TextRun({ text, size: 20, color: colors.ink })],
  });

const grid = (headers, rows, widths) => {
  const border = { style: BorderStyle.SINGLE, size: 1, color: colors.border };
  const borders = {
    top: border,
    bottom: border,
    left: border,
    right: border,
    insideHorizontal: border,
    insideVertical: border,
  };
  const makeCell = (text, index, isHeader, fill) =>
    new TableCell({
      width: { size: widths[index], type: WidthType.DXA },
      shading: {
        type: ShadingType.CLEAR,
        fill: isHeader ? colors.ink : fill ?? colors.white,
      },
      margins: { top: 100, bottom: 100, left: 110, right: 110 },
      children: [
        new Paragraph({
          children: [
            new TextRun({
              text,
              size: 18,
              bold: isHeader,
              color: isHeader ? colors.white : colors.ink,
            }),
          ],
        }),
      ],
    });
  const makeRow = (values, isHeader = false, fill) =>
    new TableRow({
      cantSplit: true,
      children: values.map((value, index) => makeCell(value, index, isHeader, fill)),
    });

  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: widths,
    borders,
    rows: [
      makeRow(headers, true),
      ...rows.map((row) =>
        Array.isArray(row)
          ? makeRow(row)
          : makeRow(row.values, false, row.fill),
      ),
    ],
  });
};

const rubricRows = [
  {
    values: [
      'Imagen Docker multietapa',
      'Dockerfile con etapas build/runtime, Node 22, dependencias de producción en runtime y usuario no root. .dockerignore excluye secretos, dependencias locales e informes.',
      'Implementado. Docker Desktop no tenía activo el daemon; build y arranque de contenedores pendientes de validar.',
    ],
    fill: colors.amber,
  },
  {
    values: [
      'Variables y secretos externos',
      'Compose usa .env externo; .env y variantes están excluidos por .gitignore/.dockerignore. .env.example contiene valores de ejemplo y JWT de práctica, no credenciales reales.',
      'Configuración revisada; no se incluyen valores secretos en este documento.',
    ],
    fill: colors.green,
  },
  {
    values: [
      'Guía reproducible',
      'docker compose up --build -d inicia API y PostgreSQL; la guía explica healthcheck, volumen, endpoint de comprobación, logs y apagado.',
      'Compose validado con docker compose config. Ejecución en Docker pendiente por daemon apagado.',
    ],
    fill: colors.amber,
  },
  {
    values: [
      'Carga básica autorizada',
      'GET http://127.0.0.1:3000/v1/ durante ventana máxima de 5 s; 2 conexiones concurrentes; límite de 1.000 solicitudes.',
      'Realizada localmente: 1.000 solicitudes en 0,51 s; 1.958,21 solicitudes/s; 0 errores, HTTP 200: 1.000; p50 0,72 ms, p95 1,86 ms, máxima 52,7 ms.',
    ],
    fill: colors.green,
  },
  {
    values: [
      'Una sola extensión mínima',
      'WebSocket con Socket.IO en /courses. Tras persistir un curso, emite course.created con id, title y level. El POST conserva autenticación JWT y rol teacher.',
      'Alcance deliberadamente pequeño; no se añadieron GraphQL ni microservicios.',
    ],
    fill: colors.green,
  },
  {
    values: [
      'Prueba/evidencia de la extensión',
      'Pruebas unitarias verifican emisión de los campos públicos y que no se emita si falla la persistencia. Guía: docs/PRUEBAS_SEMANA_15.md.',
      'Pruebas focalizadas aprobadas: 4/4; suite completa aprobada antes del ajuste de módulos: 45/45.',
    ],
    fill: colors.green,
  },
];

const testRows = [
  ['GET de comprobación', 'GET http://127.0.0.1:3000/v1/', '200; Course Hub API esta en línea'],
  ['Prueba de carga', 'Ventana máxima 5 s; concurrencia 2; 1.000 solicitudes', '1.000 respuestas HTTP 200 en 0,51 s; cero errores; 1.958,21 req/s'],
  ['Latencia', 'Medida por el script load:test', 'p50 0,72 ms; p95 1,86 ms; máxima 52,7 ms'],
  ['Gateway WebSocket', 'Vitest gateway + CoursesService', '4 pruebas aprobadas, incluida persistencia fallida'],
  ['Docker', 'Docker Compose / imagen', 'Configuración Compose válida; runtime Docker sin verificar porque el daemon no estaba activo'],
];

const children = [
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 700, after: 120 },
    children: [new TextRun({ text: 'COURSEHUB API', bold: true, size: 36, color: colors.teal })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [
      new TextRun({
        text: 'Avance integrador | Semana 15',
        bold: true,
        size: 30,
        color: colors.ink,
      }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
    children: [new TextRun({ text: 'Sesiones 29 y 30 · Docker, carga y extensión', size: 22, color: colors.teal })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 280 },
    children: [new TextRun({ text: 'German Fernández · 30 de noviembre de 2026', size: 20, color: colors.ink })],
  }),
  body('Repositorio: https://github.com/Germanxf/coursehub'),
  body('Referencia de la rúbrica: https://epanchanaf.github.io/nestjs-course/semana-15/proyecto-integrador'),
  heading('Resumen'),
  body('Se documenta el avance de producción y extensión de CourseHub API conforme a los seis criterios del proyecto integrador de semana 15. Las pruebas de carga se realizaron únicamente contra la instancia local autorizada. El estado de Docker se identifica como pendiente de ejecución real porque Docker Desktop no tenía activo su motor al momento de preparar este informe.'),
  heading('Matriz de cumplimiento'),
  grid(['Criterio', 'Implementación y evidencia', 'Estado observado'], rubricRows, [1950, 4400, 3010]),
  heading('Carga local y observaciones'),
  grid(['Medición', 'Configuración', 'Resultado'], testRows.slice(0, 3), [1600, 3500, 4260]),
  body('La prueba no representa capacidad máxima ni garantiza rendimiento en producción. La concurrencia fue intencionalmente baja y el destino fue loopback. El script impone límites de duración, solicitudes y concurrencia. En esta corrida se alcanzó el límite de 1.000 solicitudes en 0,51 s; los resultados dependen del equipo y de que la API corriera en la misma máquina.'),
  heading('Extensión seleccionada: evento de curso creado'),
  body('Se eligió WebSocket con Socket.IO porque permite notificar a clientes conectados sin cambiar el contrato REST. El gateway está en el namespace /courses y publica course.created únicamente después de guardar el curso. El mensaje contiene id, title y level; no expone datos de usuario ni secretos. La creación REST sigue protegida con JWT y rol teacher.'),
  bullet('Prueba positiva: el servicio emite el evento al recibir el curso persistido.'),
  bullet('Prueba negativa: si el guardado falla, el servicio propaga el error y no emite el evento.'),
  bullet('Prueba del gateway: verifica el nombre del evento y que el payload se limite a los campos públicos.'),
  body('La evidencia automatizada está en src/courses/course-events.gateway.spec.ts y src/courses/courses.service.spec.ts. La guía incluye el flujo manual con un cliente Socket.IO y Postman.'),
  heading('Ejecución reproducible'),
  body('Requisitos: Node.js 22 o superior, npm, Docker Desktop con motor Linux activo y configuración local creada a partir de .env.example. Sustituir los valores de práctica localmente; nunca adjuntar .env ni tokens.'),
  body('Stack local: docker compose up --build -d. Verificar con docker compose ps y GET http://localhost:3000/v1/. Revisar con docker compose logs api y detener con docker compose down. PostgreSQL conserva los datos en el volumen coursehub-data.'),
  body('Carga: npm run load:test. Para la ejecución registrada se utilizaron LOAD_DURATION_SECONDS=5 y LOAD_CONCURRENCY=2; el script tiene máximo de 30 segundos, 10 conexiones y 1.000 solicitudes, y solo consulta 127.0.0.1.'),
  body('WebSocket: conectar un cliente Socket.IO a http://localhost:3000/courses, escuchar course.created y crear un curso por POST /v1/courses con JWT de teacher. Verificar que la respuesta 201 y el evento incluyan el mismo id, title y level.'),
  heading('Variables y manejo de secretos'),
  body('La aplicación requiere NODE_ENV, PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, JWT_SECRET y JWT_EXPIRES_IN. docker-compose.yml toma valores desde el entorno y .env externo; el Dockerfile no copia el archivo de secretos. En producción NODE_ENV=production desactiva synchronize y se debe preparar el esquema mediante migraciones. Este informe no registra valores reales.'),
  heading('Archivos de referencia'),
  bullet('Dockerfile y .dockerignore: construcción multietapa y exclusión de archivos locales.'),
  bullet('docker-compose.yml: API y PostgreSQL para entorno reproducible de práctica.'),
  bullet('scripts/load-test.mjs: carga acotada con latencia, tasa, códigos HTTP y errores.'),
  bullet('src/courses/course-events.gateway.ts: gateway Socket.IO de eventos de cursos.'),
  bullet('docs/PRUEBAS_SEMANA_15.md: pasos detallados para probar y recoger evidencia.'),
  heading('Pendiente para completar la demostración'),
  body('Antes de presentar, iniciar Docker Desktop y ejecutar la construcción y el stack descritos arriba. Guardar evidencia propia de docker compose ps y del endpoint. La carga local ya fue realizada y sus métricas se registran en este informe. No declarar la imagen construida hasta verificarla en Docker.'),
];

const report = new Document({
  creator: 'CourseHub',
  title: 'Avance integrador CourseHub - Semana 15',
  subject: 'Docker multietapa, prueba de carga y extensión WebSocket',
  styles: {
    default: { document: { run: { font: 'Aptos', size: 21, color: colors.ink } } },
  },
  sections: [
    {
      properties: {
        page: { margin: { top: 720, right: 850, bottom: 720, left: 850 } },
      },
      children,
    },
  ],
});

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, await Packer.toBuffer(report));
console.log(`Generated ${outputPath}`);