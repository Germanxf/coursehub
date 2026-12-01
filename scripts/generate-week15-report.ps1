$ErrorActionPreference = 'Stop'

$outputPath = Join-Path $env:USERPROFILE 'Downloads\Informe_Integrador_Semana_15_CourseHub.docx'
$word = $null
$document = $null
$script:selection = $null

function Add-ReportText {
  param(
    [Parameter(Mandatory = $true)][string]$Text,
    [int]$Size = 11,
    [bool]$Bold = $false,
    [int]$Alignment = 0,
    [int]$SpaceBefore = 0,
    [int]$SpaceAfter = 6
  )

  $script:selection.Font.Name = 'Aptos'
  $script:selection.Font.Size = $Size
  $script:selection.Font.Bold = [int]$Bold
  $script:selection.ParagraphFormat.Alignment = $Alignment
  $script:selection.ParagraphFormat.SpaceBefore = $SpaceBefore
  $script:selection.ParagraphFormat.SpaceAfter = $SpaceAfter
  $script:selection.TypeText($Text)
  $script:selection.TypeParagraph()
}

try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $word.DisplayAlerts = 0
  $document = $word.Documents.Add()
  $script:selection = $word.Selection

  Add-ReportText 'COURSEHUB API' 22 $true 1 36 4
  Add-ReportText 'Avance integrador | Semana 15' 18 $true 1 0 4
  Add-ReportText 'Sesiones 29 y 30: Docker, carga y extensión' 12 $false 1 0 18
  Add-ReportText 'German Fernández | 30 de noviembre de 2026' 10 $false 1 0 10
  Add-ReportText 'Repositorio: https://github.com/Germanxf/coursehub' 10 $false 1
  Add-ReportText 'Rúbrica: https://epanchanaf.github.io/nestjs-course/semana-15/proyecto-integrador' 10 $false 1 0 18

  Add-ReportText 'Resumen' 16 $true 0 10 5
  Add-ReportText 'Este informe documenta el avance de producción y extensión de CourseHub API conforme a los seis criterios de la semana 15. La carga se ejecutó únicamente contra localhost. Se distingue entre lo implementado y lo que no pudo verificarse porque Docker Desktop no tenía activo su motor.'

  Add-ReportText '1. Imagen Docker multietapa' 14 $true 0 12 4
  Add-ReportText 'Implementación: Dockerfile con etapas build y runtime sobre Node 22. La etapa final instala solo dependencias de producción, copia dist y ejecuta con el usuario node. .dockerignore excluye secretos, dependencias locales, pruebas e informes.'
  Add-ReportText 'Estado: implementado en el repositorio. La construcción y ejecución de la imagen quedan pendientes de validación porque el daemon de Docker no estaba activo en esta máquina.'

  Add-ReportText '2. Variables y secretos externos' 14 $true 0 12 4
  Add-ReportText 'La aplicación recibe NODE_ENV, PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, JWT_SECRET y JWT_EXPIRES_IN desde el entorno. Compose usa un archivo .env local externo; .env no se copia a la imagen ni se incluye en el repositorio. .env.example contiene valores de ejemplo, no credenciales reales.'
  Add-ReportText 'En producción NODE_ENV=production desactiva synchronize; el esquema debe prepararse mediante migraciones. Este informe no registra valores secretos.'

  Add-ReportText '3. Guía reproducible' 14 $true 0 12 4
  Add-ReportText 'Requisitos: Node.js 22 o superior, npm y Docker Desktop con el motor Linux activo. Crear .env local desde .env.example y reemplazar los valores de práctica.'
  Add-ReportText 'Iniciar API y PostgreSQL: docker compose up --build -d. Verificar con docker compose ps y GET http://localhost:3000/v1/. Consultar registros con docker compose logs api y detener con docker compose down. PostgreSQL conserva datos en el volumen coursehub-data.'
  Add-ReportText 'La sintaxis de Compose fue validada. No se afirma que el contenedor haya iniciado: el daemon de Docker estaba apagado.'

  Add-ReportText '4. Carga básica y observaciones' 14 $true 0 12 4
  Add-ReportText 'Entorno autorizado: API local en 127.0.0.1:3000. Ruta GET /v1/. Ventana máxima configurada: 5 segundos. Concurrencia: 2. Límite del script: 1.000 solicitudes.'
  Add-ReportText 'Resultado observado: 1.000 solicitudes completadas en 0,51 s; 1.958,21 solicitudes por segundo; 1.000 respuestas HTTP 200; cero errores.'
  Add-ReportText 'Latencias: p50 = 0,72 ms; p95 = 1,86 ms; máxima = 52,7 ms.'
  Add-ReportText 'Observación: la ejecución alcanzó el límite de solicitudes antes de agotar la ventana de 5 segundos. Esta medición local y de baja concurrencia no certifica capacidad ni rendimiento de producción; los resultados dependen del equipo y su carga.'

  Add-ReportText '5. Extensión mínima seleccionada: WebSocket' 14 $true 0 12 4
  Add-ReportText 'Se eligió Socket.IO en el namespace /courses. Después de guardar un curso, el servidor emite course.created con id, title y level. El POST /v1/courses conserva la autenticación JWT y el rol teacher. No se añadieron GraphQL ni microservicios.'
  Add-ReportText 'El alcance es deliberadamente pequeño: notificar a clientes conectados cuando se crea un curso sin alterar el contrato REST.'

  Add-ReportText '6. Prueba y evidencia de la extensión' 14 $true 0 12 4
  Add-ReportText 'Las pruebas automatizadas verifican el evento y sus campos públicos, y comprueban que no se emita si falla la persistencia. Pruebas focalizadas: 4 aprobadas. La guía docs/PRUEBAS_SEMANA_15.md describe cómo conectar un cliente Socket.IO y comprobar el flujo REST con un JWT teacher.'
  Add-ReportText 'La suite del proyecto pasó 45/45 pruebas; lint y build terminaron correctamente después de corregir las importaciones de AuthModule que impedían iniciar la API.'

  Add-ReportText 'Comandos de verificación' 14 $true 0 12 4
  Add-ReportText 'npm run load:test'
  Add-ReportText 'npm test'
  Add-ReportText 'npm run lint'
  Add-ReportText 'npm run build'
  Add-ReportText 'Para reconstruir este informe desde el repositorio: npm run docs:week15.'

  Add-ReportText 'Evidencias para la demostración' 14 $true 0 12 4
  Add-ReportText 'Presentar la salida JSON de load:test y una captura de la respuesta GET local. Cuando Docker Desktop esté activo, ejecutar la guía reproducible y guardar docker compose ps y la respuesta del contenedor. Para WebSocket, mostrar el evento course.created junto con el POST 201 y su prueba automatizada. No incluir tokens, contraseñas ni .env en capturas.'

  $document.SaveAs2($outputPath, 16)
  $document.Close($false)
  $word.Quit()
  Write-Output "Generated $outputPath"
}
finally {
  if ($document) {
    try { $document.Close($false) } catch {}
    [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($document)
  }
  if ($word) {
    try { $word.Quit() } catch {}
    [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($word)
  }
  [GC]::Collect()
  [GC]::WaitForPendingFinalizers()
}