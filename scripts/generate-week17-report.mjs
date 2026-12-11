import { mkdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(process.env.USERPROFILE || homedir(), 'Downloads', 'Informe_Etapa_4_CourseHub.docx');
const ink = '183A32';
const green = '34745D';
const line = 'CDD8D0';

const p = (text, options = {}) => new Paragraph({
  spacing: { after: 120 },
  children: [new TextRun({ text, size: 21, color: ink, ...options })],
});

const h = (text, level = HeadingLevel.HEADING_1) => new Paragraph({
  heading: level,
  spacing: { before: 240, after: 120 },
  children: [new TextRun({ text, bold: true, color: green })],
});

function makeTable(headers, rows, widths) {
  const border = { style: 'single', size: 1, color: line };
  const borders = { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border };
  const cell = (text, index, isHeader) => new TableCell({
    width: { size: widths[index], type: WidthType.DXA },
    shading: isHeader ? { fill: ink, color: 'FFFFFF', type: 'clear' } : undefined,
    margins: { top: 90, bottom: 90, left: 100, right: 100 },
    children: [new Paragraph({ children: [new TextRun({ text, size: 18, bold: isHeader, color: isHeader ? 'FFFFFF' : ink })] })],
  });
  const row = (cells, isHeader = false) => new TableRow({ children: cells.map((value, index) => cell(value, index, isHeader)) });
  return new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: widths,
    borders,
    rows: [row(headers, true), ...rows.map((values) => row(values))],
  });
}

const rubric = [
  ['Integración con cliente web (3)', 'Implementado en código: React/Vite/TypeScript, Router, Fetch central, Context, login, catálogo/detalle, escritura por rol y errores 400/401/403/404. Build web pasó. Compose no se ejecutó: daemon Docker no disponible en el entorno de trabajo.'],
  ['API para integración (1)', 'CORS usa CORS_ORIGINS validado con Joi; Swagger local enlazado desde el cliente y URL de API configurable por VITE_API_URL. URLs y contrato documentados.'],
  ['Contenedores (2)', 'Dockerfile multietapa para API y cliente, PostgreSQL + API + frontend en Compose y procedimiento único documentado. Configuración Compose valida; el arranque real queda pendiente porque Docker Desktop no está instalado/activo aquí.'],
  ['CI y calidad (2)', 'Workflow ejecuta instalación lockfile, lint, Vitest, Jest, E2E y build API; además instala y construye el cliente. El workflow se publica en GitHub con el push; el resultado remoto debe revisarse en Actions.'],
  ['Despliegue y defensa (2)', 'Hay demostración local preparada y guion operativo, pero no se configuró proveedor, dominio ni secretos de hosting. No se inventa una URL pública: este criterio requiere un despliegue del equipo y defensa en vivo.'],
];

const endpointRows = [
  ['POST', '/v1/auth/login', 'Público', 'Devuelve JWT y rol.'],
  ['GET', '/v1/courses?page=1&limit=8', 'Público', 'Colección paginada consumida por catálogo.'],
  ['GET', '/v1/courses/:id', 'Público', 'Detalle consumido por ficha de curso.'],
  ['POST', '/v1/courses', 'Bearer + teacher', 'Escritura desde el formulario docente.'],
  ['GET', '/docs', 'Entorno no producción', 'OpenAPI de la API.'],
];

const environmentRows = [
  ['CORS_ORIGINS', 'http://localhost:5173', 'Orígenes web autorizados, separados por coma.'],
  ['VITE_API_URL', 'http://localhost:3000/v1', 'URL base incorporada al cliente al construirlo.'],
  ['PORT / CLIENT_PORT', '3000 / 5173', 'Puertos locales publicados por Compose.'],
  ['DB_HOST / DB_PORT', 'database / 5432 en Compose', 'Conexión privada API-PostgreSQL.'],
  ['JWT_SECRET / JWT_EXPIRES_IN', 'Secreto local / 15m', 'Usar secreto robusto externo en producción.'],
];

const testRows = [
  ['npm test', '45 pruebas Vitest pasan (12 archivos).'],
  ['npm run test:jest', '3 pruebas Jest pasan con mocks.'],
  ['npm run test:e2e:stage3', '9 pruebas HTTP/WebSocket/OpenAPI pasan en entorno aislado.'],
  ['npm run lint', 'oxlint termina sin errores.'],
  ['npm run build (raíz)', 'NestJS compila correctamente.'],
  ['npm run build (client)', 'TypeScript y Vite compilan correctamente.'],
  ['docker compose config -q', 'Configuración Compose válida.'],
  ['Interfaz local en 390 px', 'Navegación y layout visibles; conexión rechazada se presenta como aviso con reintento.'],
  ['docker compose up --build -d', 'No ejecutado: Docker CLI presente, daemon Docker Desktop no disponible. Repetir con Docker Desktop activo.'],
  ['GitHub Actions', 'Workflow incorporado; confirmar estado del run después del push.'],
];

const children = [
  new Paragraph({ spacing: { before: 700, after: 140 }, children: [new TextRun({ text: 'COURSEHUB API + WEB', size: 36, bold: true, color: green })] }),
  new Paragraph({ spacing: { after: 240 }, children: [new TextRun({ text: 'Informe final | Etapa 4: Integración web y despliegue', size: 29, bold: true, color: ink })] }),
  p('Desarrollo Backend Web con NestJS, React, Vite, TypeScript, PostgreSQL y Docker.'),
  p(`Fecha: ${new Date().toLocaleDateString('es-EC')} | Repositorio: https://github.com/Germanxf/coursehub`),
  h('Integrantes y responsabilidades'),
  makeTable(['Integrante', 'Responsabilidad', 'Contribución verificable'], [
    ['[Nombre y apellido 1]', 'API, autenticación e integración de contratos', '[Completar con commits del integrante]'],
    ['[Nombre y apellido 2]', 'Cliente React, sesión y flujos de usuario', '[Completar con commits del integrante]'],
    ['[Nombre y apellido 3]', 'Contenedores, PostgreSQL y despliegue', '[Completar con commits del integrante]'],
    ['[Nombre y apellido 4]', 'CI, pruebas y documentación', '[Completar con commits del integrante]'],
  ], [2100, 3600, 3660]),
  p('Completar con nombres y responsabilidades reales del grupo. Cada integrante debe explicar su contribución y realizar la entrega individual que solicite Moodle.'),
  h('1. Resumen ejecutivo'),
  p('La solución incorpora un cliente web mínimo pero operativo sobre una API NestJS versionada. El cliente inicia sesión, conserva el token y rol en Context API y localStorage, consulta la colección y el detalle de cursos, y ofrece alta de curso solo a una cuenta con rol teacher. Los errores HTTP principales se convierten en mensajes comprensibles.'),
  p('Se incluye un procedimiento Docker Compose para PostgreSQL, API y cliente, configuración CORS por entorno y un workflow de GitHub Actions que valida ambos proyectos. El informe separa la implementación verificable de los puntos que aún requieren ejecución en un host de despliegue.'),
  h('2. Arquitectura'),
  p('Navegador -> React 19 + TypeScript + Vite + React Router -> cliente Fetch centralizado -> NestJS /v1 -> TypeORM -> PostgreSQL. El navegador recibe el JWT de /auth/login; SessionContext conserva accessToken y User.role. Los writes añaden Authorization: Bearer y el API valida autenticación y roles. CORS permite únicamente los orígenes listados en CORS_ORIGINS.'),
  p('Docker Compose coordina tres servicios: database (PostgreSQL 15 con healthcheck y volumen), api (imagen Node multietapa) y client (bundle Vite servido por Nginx con fallback SPA). Los puertos se publican en loopback para una demo de desarrollo local.'),
  h('3. Flujos web entregados'),
  p('Inicio de sesión: formulario envía email/password a POST /v1/auth/login; el JWT y el perfil { id, email, role } persisten al recargar; la navegación ofrece cierre de sesión.'),
  p('Consulta: catálogo llama GET /v1/courses?page=...&limit=8; botones de paginación usan los metadatos de la API. Cada curso abre /courses/:id y solicita GET /v1/courses/:id.'),
  p('Escritura por rol: el botón y formulario Nuevo curso se muestran solo si el rol guardado es teacher. POST /v1/courses incluye el Bearer token; la autorización real se valida nuevamente en el servidor.'),
  p('Errores: 400 indica que se revisen datos; 401 solicita iniciar sesión otra vez; 403 explica que faltan permisos; 404 indica recurso no encontrado; errores de conexión incluyen una acción Reintentar.'),
  h('4. Contrato consumido'),
  makeTable(['Método', 'Ruta', 'Acceso', 'Uso'], endpointRows, [1100, 3150, 2050, 3060]),
  p('Swagger local: http://localhost:3000/docs. El vínculo API del cliente deriva del VITE_API_URL para no quedar fijado al host local.'),
  h('5. Configuración por entorno'),
  makeTable(['Variable', 'Valor de demostración', 'Propósito'], environmentRows, [2300, 2850, 4210]),
  p('Compose acepta los valores desde el entorno o un archivo .env opcional basado en .env.example. Los valores por defecto de DB_PASSWORD y JWT_SECRET sirven exclusivamente para práctica local; producción necesita secretos aleatorios administrados fuera del repositorio. Para un frontend alojado en otro dominio se deben alinear VITE_API_URL y CORS_ORIGINS.'),
  h('6. Arranque reproducible y demostración'),
  p('Requisitos: Docker Desktop con motor Linux activo y Docker Compose v2. Desde la raíz del repositorio ejecutar: docker compose up --build -d. Acceder a http://localhost:5173 (cliente), http://localhost:3000/v1 (API) y http://localhost:3000/docs (Swagger). Detener conservando datos: docker compose down. docker compose down -v elimina el volumen local.'),
  p('Para la operación teacher: registrar una cuenta por POST /v1/auth/register, asignar teacher en la base de desarrollo con UPDATE users SET role = \'teacher\' WHERE email = \'docente@coursehub.local\'; iniciar sesión en la web y crear/abrir un curso. El registro público siempre asigna student y no acepta que el cliente escoja roles.'),
  h('7. Contenedores y CI'),
  p('La API usa Dockerfile multietapa Node 22 y la interfaz usa client/Dockerfile multietapa Node + Nginx. Compose espera la salud de PostgreSQL antes de iniciar la API. Nginx entrega index.html como fallback de rutas del cliente.'),
  p('GitHub Actions corre en push y pull_request hacia main: npm ci de API; oxlint; Vitest; Jest; E2E aislado; build Nest; npm ci de client; typecheck/build Vite. El run remoto se debe revisar en la pestaña Actions luego del push.'),
  h('8. URLs y estado de publicación'),
  p('URLs locales documentadas: cliente http://localhost:5173, API http://localhost:3000/v1 y Swagger http://localhost:3000/docs fuera de producción.'),
  p('No se configuró un proveedor de nube, dominio, base administrada ni secretos de despliegue en el entorno disponible; por tanto no existe una URL pública verificable y no se reporta una ficticia. La dirección de producción debe agregarse al terminar el despliegue del equipo. En producción: establecer NODE_ENV=production, aplicar migraciones primero, configurar TLS y CORS con el dominio real y construir el cliente con VITE_API_URL=https://<host-api>/v1. Swagger está deshabilitado en producción por configuración actual.'),
  h('9. Resultados y evidencia'),
  makeTable(['Verificación', 'Resultado observado'], testRows, [3000, 6360]),
  p('El build de React/Vite se ejecutó localmente. La vista del cliente se abrió a 390 px y mostró el estado de API no disponible con explicación y reintento. No fue posible validar login, colección, detalle ni escritura contra la API integrada porque Docker Desktop no está instalado/activo y PostgreSQL local no está disponible.'),
  p('El CLI de Docker está presente, pero docker compose up --build -d respondió que no pudo abrir el pipe del motor Docker Desktop. Debe repetirse el inicio integrado y verificar GitHub Actions desde el equipo del grupo con Docker Desktop y acceso al repositorio.'),
  h('10. Matriz de rúbrica'),
  makeTable(['Criterio / puntaje', 'Estado sustentado'], rubric, [2500, 6860]),
  p('La calificación corresponde al docente. La integración web/API, el CORS, la configuración, contenedores y CI están implementados en el repositorio. La reproducción integrada y el despliegue público quedan condicionados a ejecutar Docker/hosting y revisar el workflow remoto; no se presentan como verificados en este equipo.'),
  h('11. Archivos principales'),
  p('client/src/App.tsx y páginas de login/cursos/detalle; client/src/lib/api.ts; client/src/auth/SessionContext.tsx; client/Dockerfile y client/nginx.conf; src/main.ts y src/app.module.ts para CORS; docker-compose.yml; .github/workflows/quality.yml; README.md.'),
  h('12. Lista final del equipo'),
  p('Completar los cuatro integrantes y asignaciones; ejecutar docker compose up --build -d en un host con Docker Desktop activo; probar login, colección, detalle y creación de curso; comprobar la ejecución del workflow en GitHub Actions; configurar o documentar el despliegue si se obtiene un proveedor; adjuntar captura o URL real; subir este documento individualmente a Moodle.'),
];

const doc = new Document({
  creator: 'CourseHub',
  title: 'Informe detallado de la cuarta etapa - CourseHub',
  subject: 'Integración web final y despliegue',
  styles: { default: { document: { run: { font: 'Aptos', size: 21, color: ink } } } },
  sections: [{ properties: { page: { margin: { top: 850, right: 850, bottom: 850, left: 850 } } }, children }],
});

await mkdir(dirname(output), { recursive: true });
await writeFile(output, await Packer.toBuffer(doc));
console.log(`Generated ${output}`);