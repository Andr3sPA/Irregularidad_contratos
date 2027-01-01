# Seguimiento

## 25 de noviembre de 2026 · Fase 0

- Punto de partida `46e0b92` en `main`, remoto `origin`, único archivo versionado `.gitattributes`. Sin proyecto, dependencias, scripts, CI ni .env en la raíz. Node v20.20.2 y npm 10.8.2 detectados.
- Investigadas fuentes oficiales, respuestas de prueba Socrata sin token, planes gratuitos, compatibilidad documental y configuración futura.
- Redactados plan, arquitectura, esquema preliminar, fuentes, metodología, entorno, despliegue y decisiones. Se añadió protección de archivos de entorno y plantilla vacía.
- Validación de esta fase: revisión de Markdown, reglas de ignore y diff de Git. Los scripts de aplicación se crean en fase 1; no se ejecutaron tests de aplicación, lint, typecheck, build ni E2E.
- Estado actual: **EN VALIDACIÓN**. La próxima tarea es aprobar 0.3 antes de implementar.

- Publicación: el primer push HTTPS a origin/main falló porque Git no pudo obtener una credencial de GitHub en esta sesión. Si el remoto sigue detrás, iniciar sesión con Git Credential Manager o gh en una terminal interactiva y reintentar.

- Configuración local: se creó .env a partir de la plantilla sin secretos. Se comprobó que Git ignora .env y versiona .env.example y .gitignore.

- Validación de .env actualizado: Neon devolvió SELECT 1 correctamente; Datos Abiertos confirmó identidad y devolvió una fila de SECOP II con las claves configuradas. Se documentaron los nombres sin valores, Google quedó diferido y el primer despliegue requiere revisión de variables con el usuario.

## 26 de noviembre de 2026 · Esqueleto público

- La solicitud de continuar se tomó como aprobación de la fase 0. Se implementaron ocho páginas públicas en Next.js 16.4.6, React 19.3.1, TypeScript estricto y Tailwind CSS, con estados vacíos y enlaces oficiales. La importación de contratos corresponde a la fase 2.
- Se verificó Node.js 22.23.5 y se fijaron versiones mediante package-lock.json. Drizzle y Zod quedaron configurados para conectar Neon a demanda. La comprobación de solo lectura confirmó SELECT 1. El .env sigue ignorado por Git. La fase no requiere credenciales adicionales.
- Validaciones ejecutadas: npm run test (3 pruebas), npm run lint (sin hallazgos), npm run typecheck, npm run build con variables de servicio vacías y npm run test:e2e (4 pruebas de navegación en escritorio y móvil). Se repitió Playwright tras ampliar el tiempo de espera de navegación.
- Vercel queda pendiente de la revisión de variables antes del primer despliegue.
- Instalación reproducible confirmada con npm ci en una carpeta temporal vacía con Node 22. La fase 1 está COMPLETADA. La tarea siguiente del plan es 2.1.

## Fase 2 · Perfilado inicial

- Tarea 2.1 completada con consultas reales de solo lectura. Se observaron 48.965 contratos distintos en la ventana. La relación con procesos quedó opcional y el cursor por firma e ID pasó la comprobación de dos páginas.
- Se documentaron campos, procedencia, cobertura parcial y pendientes en docs/SECOP_PILOT_PROFILE.md. Tarea siguiente 2.2. Este cambio es documental y no modifica código, infraestructura o datos.

### Tarea 2.2 · Adaptadores y migración

- Migración Drizzle aplicada en Neon. La vista previa consultó 250 contratos sin escritura. Dos ejecuciones de escritura procesaron el mismo lote de 100 usando las credenciales locales. Tras cada ejecución, PostgreSQL reportó 100 contratos distintos, 100 enlaces de origen y 3 procesos vinculados.
- Pasaron Vitest (6 pruebas), lint, typecheck, build y Playwright (4 pruebas). El portal muestra que la publicación de los datos del piloto está pendiente.
- Sin variables nuevas ni despliegue. La corrida completa, el contraste con SECOP I y la publicación de datos corresponden a las tareas siguientes.

### Tarea 2.3 · Carga del piloto

- SECOP II: 5.000 contratos distintos, 43 vínculos a procesos, 5.000 enlaces oficiales. Corte el 9 de enero de 2026 a las 14:51:43.504.
- SECOP I: 4.117 filas de origen y 3.884 UID. La reejecución de 100 filas conservó el recuento. Las referencias compartidas entre plataformas quedan como diagnóstico; no se fusionaron registros.
- Tablas e índices del piloto: aproximadamente 5,42 MiB en Neon. Seguimiento de cancelaciones pendiente de una fuente accesible. Detalle en docs/SECOP_PILOT_PROFILE.md.
- La tarea 2.3 deja los datos en Neon. Permanecen pendientes su publicación en el buscador y la revisión previa de Vercel. No se añadieron variables.
- Pasaron Vitest (6 pruebas), lint, typecheck, build y Playwright (4 pruebas).

### Tarea 2.4 · Evidencia complementaria

- Se verificaron cuatro fuentes en una muestra de 100 contratos. En Neon se guardaron 104 modificaciones de 66 contratos y 704 filas de ejecución de 78 contratos. La reejecución sobre 25 contratos mantuvo ambos totales. Las tablas e índices nuevos reportaron 286.720 bytes.
- Se documentaron seis PAA y 4.934 referencias a documentos. Los PAA quedan como contexto de entidad y año; los documentos como referencias al catálogo oficial. Los registros de ejecución se conservan por fila y no se agregan a un porcentaje contractual.
- La fase 2 deja el piloto listo para desarrollar el buscador con datos de Neon. Sin variables adicionales ni despliegue.
- Pasaron Vitest (6 pruebas), ESLint, TypeScript, el build de producción y Playwright (4 pruebas).

## Fase 3 · Buscador público

- La ruta /contratos consulta Neon y muestra el corte del piloto de 5.000 contratos SECOP II. Ofrece filtros compartibles, orden por firma, navegación por cursor de 20 resultados y enlaces oficiales. El proveedor se filtra por código SECOP; los nombres quedan pendientes de validación al desarrollar perfiles.
- La consulta directa a Neon confirmó dos páginas de 20 sin IDs compartidos y cero resultados para un filtro inexistente. Pasaron 8 pruebas unitarias, TypeScript, build de producción y 8 pruebas Playwright.
- El primer despliegue sigue pendiente de revisión. La ruta usa DATABASE_URL y no requiere variables adicionales.
- ESLint pasó. Tarea 3.1 completada; sigue la tarea 3.2 de fichas y directorios.

### Tarea 3.2 · Fichas y directorios

- Desde el buscador se puede abrir la ficha oficial del registro del piloto, navegar a entidad o proveedor por código SECOP y consultar el proceso y el índice documental. La ficha muestra la evidencia de modificaciones y ejecución cuando existe en la muestra. Los perfiles ofrecen conteos y hasta 20 contratos recientes; los directorios, filtro y páginas de 30.
- Los nombres de proveedores se mantienen pendientes de validación de publicabilidad. Se presentan códigos de plataforma. Campos ausentes se muestran como no disponibles; las cifras corresponden al piloto.
- Verificados Neon, 8 pruebas unitarias, 14 pruebas Playwright, ESLint, TypeScript y build. Fase 3 completada para el piloto. Siguiente bloque: calibrar señales y publicar metodología. Las cuentas siguen opcionales. Sin variables nuevas ni despliegue.

## Fase 4 · Señales iniciales

- Se publicaron reglas versionadas para completitud de cuatro campos y modificaciones generales repetidas, con fórmula, umbral, evidencia, confianza y limitaciones. El explorador consulta Neon al abrir la página. La metodología se publica como página independiente.
- Neon confirmó 0 coincidencias de completitud entre 5.000 contratos y 2 coincidencias por modificaciones generales repetidas, de 9 y 6 eventos. La evidencia de modificaciones contiene 104 eventos en 66 contratos de la muestra de 100. Los hallazgos describen el corte local.
- Pasaron 10 pruebas unitarias, ESLint, TypeScript, build con variables de servicio vacías y 18 pruebas Playwright con datos del piloto. Sin variables nuevas ni despliegue. La tarea siguiente es 5.1, estadísticas verificadas contra PostgreSQL.

## 27 de noviembre de 2026 · Estadísticas del piloto

- La ruta /estadisticas consulta Neon y muestra cobertura real, 5.000 contratos con firmas del 1 al 9 de enero, valores reportados y desgloses por departamento, modalidad, entidad y fecha. Presenta aparte los eventos y las señales de la muestra.
- SQL independiente confirmó el conteo total, la suma decimal publicada, los 104 eventos y la conciliación de todos los desgloses completos. Pasaron 10 pruebas unitarias, ESLint, TypeScript, build y las dos pruebas de Playwright del tablero en escritorio y móvil.
- Siguiente tarea 5.2: relaciones entidad-proveedor y comparaciones. La implementación no agrega variables. El primer despliegue requiere verificar y presentar al usuario el inventario final y recibir su aprobación.

### Tarea 5.2 · Relaciones del piloto

- El tablero agrupa códigos de entidad y proveedor, presenta recuentos y participación dentro de la entidad, muestra la modalidad más frecuente del vínculo y enlaza ambos perfiles. Un segundo listado cuenta la presencia de cada proveedor en entidades distintas.
- Consultas SQL independientes confirmaron el primer vínculo, 4 de 41 contratos, y el alcance del primer proveedor, 4 entidades. Los resultados se limitan al piloto SECOP II.
- Para el piloto se eligieron listas navegables y legibles sin depender de un grafo visual. Un grafo interactivo queda sujeto a una pregunta de análisis y a acceso equivalente por teclado y texto. DIVIPOLA se reserva para homologar ubicaciones con claves territoriales verificadas antes de ampliar la cobertura. [DANE](https://www.dane.gov.co/index.php/sistema-estadistico-nacional-sen/normas-y-estandares/nomenclaturas-y-clasificaciones/nomenclaturas/codificacion-de-la-division-politica-administrativa-de-colombia-divipola).
- Pasaron 10 pruebas unitarias, ESLint, TypeScript, build y las 20 pruebas Playwright. Para la suite completa se usaron copias locales de los archivos de OneDrive en una carpeta ignorada, porque el descubrimiento predeterminado omitía los archivos con atributo ReparsePoint. Sin nuevas variables ni despliegue. Sigue la sincronización del piloto.

## Fase 7 · Sincronización reanudable

- Migración 0003 aplicada en Neon. El CLI confirma cursor y escrituras en la misma transacción y compara la revisión para rechazar escrituras simultáneas desde un cursor obsoleto. Admite límites por lote, vista previa y reinicio explícito de la lectura para conciliación.
- En Neon se hizo una corrida de 100 filas y se reanudó hasta 200. Una tercera ejecución no escribió contratos. Una prueba de rollback preservó la revisión; de dos avances concurrentes sobre la misma revisión solo uno se confirmó. Se mantuvieron 5.000 contratos distintos.
- Pasaron 12 pruebas unitarias, incluidas respuestas 429, timeout y caída 503 simuladas, ESLint, TypeScript, build y 20 pruebas Playwright. Sigue 7.2, programación y control de consumo. Sin variables adicionales ni despliegue.

### Tarea 7.2 · Programación y control de consumo

- Workflow diario y manual preparado para la rama predeterminada, con máximo de cinco lotes, 12 minutos por corrida y salida resumida. Las escrituras requieren configurar DATABASE_URL como secreto de Actions. No se modificó .env.
- El corte preventivo de PostgreSQL está en 800.000.000 bytes. La corrida local reprodujo el comando del workflow sin claves Socrata, avanzó de 200 a 700 filas del ciclo y mantuvo los 5.000 contratos únicos. El tamaño medido antes de esa corrida fue 14.352.384 bytes. El uso facturado de Neon y los minutos disponibles en GitHub requieren revisión de las consolas.
- Pasaron la validación YAML, 15 pruebas unitarias, ESLint, TypeScript, build y 20 Playwright. Tarea EN VALIDACIÓN hasta verificar ejecución manual y programada en GitHub. El primer despliegue sigue sujeto a la revisión final de variables y a la autorización del usuario.

## 27 de noviembre de 2026 · Preparación para Vercel

- El build pasó con las variables de servicio vacías. Las rutas públicas se probaron con DATABASE_URL como única variable de servicio efectiva. Las variables de ingesta, migraciones y autenticación quedaron vacías durante esa prueba.
- La credencial local tiene permisos SELECT, INSERT, UPDATE y DELETE. Para Vercel Production se requiere una conexión de solo lectura bajo el mismo nombre DATABASE_URL. No se alteraron .env, roles ni datos. Se documentó el inventario y el procedimiento en docs/DEPLOYMENT.md.
- Se añadieron cabeceras defensivas y se verificaron en el servidor de producción local. Pasaron 16 pruebas unitarias, ESLint, TypeScript, build y 22 casos Playwright. Quedan pendientes la validación del rol de producción, el control HTTP distribuido en Hobby, la ejecución remota de Actions y la aprobación del despliegue.

### Prueba del rol de solo lectura

- Se creó el rol portal_reader en el proyecto Neon existente y se concedió SELECT sobre cuatro tablas del portal. Se comprobaron permisos efectivos y ausencia de escrituras, creación en public y lectura del checkpoint. El rol leyó 5.000 contratos.
- Pasaron 22 pruebas Playwright con DATABASE_URL del rol de solo lectura como única variable de servicio. La credencial se conserva en el perfil local de Windows fuera del repositorio y OneDrive. No se modificó el .env del proyecto. El inventario de Vercel Production queda en una sola variable: DATABASE_URL.
- No se modificaron los registros del piloto ni se desplegó a Vercel. Pendientes la sincronización remota y la aprobación y verificación de la cuenta Hobby antes de desplegar.

### Comprobación de acceso al despliegue

- Antes de este registro, main y la referencia local origin/main coincidían en 4739b10. La API de GitHub sin autenticación devolvió 404 y no permitió verificar el estado de Actions.
- La credencial local de solo lectura sigue disponible. La sesión no tiene CLI autenticado, proyecto Vercel vinculado ni VERCEL_TOKEN. La consulta de sesiones del navegador caducó. Falta acceso autenticado para comprobar el plan de la cuenta, configurar DATABASE_URL y verificar un despliegue. No se publicó el portal.

### Entrega manual y recuperación local

- El usuario realizará el primer despliegue en Vercel. Inventario cerrado para esta versión: DATABASE_URL de solo lectura en Production. El .env local queda intacto. GitHub Actions es una configuración separada.
- Se compiló la revisión 2de82d4 en un checkout temporal y se verificaron cinco rutas en esa revisión y en el build actual contra Neon de solo lectura. Se restauró una copia PGlite en memoria con los cuatro conjuntos públicos y coincidieron los recuentos y la suma decimal. Neon no recibió escrituras.
- No se modificó código de aplicación en este avance. Quedan la comprobación del primer despliegue, el ensayo de historial en Neon y la validación remota de Actions.

### Identidad editorial del portal

- Se incorporó el nombre de presentación Rastro Público, una portada con búsqueda directa y una jerarquía visual que da prioridad a la cobertura, las fuentes y las señales verificables. Cabecera, pie y encabezados interiores comparten el tratamiento editorial.
- La imagen de portada se generó con la herramienta integrada ImageGen y se guardó optimizada en public/images/obra-vial-andina.webp. Se identifica como imagen generada para distinguirla de evidencia contractual.
- Prompt de la imagen: Use case: photorealistic-natural. Asset type: editorial image for a Colombian civic procurement portal. A fictional small road improvement site in the Colombian Andes, viewed at shoulder height, with a freshly poured concrete retaining structure in the foreground, one scuffed orange traffic cone and aging yellow caution tape, a modest brick-and-plaster hillside settlement and misty green folds of mountain beyond. Authentic observational photojournalism, subdued olive and clay palette, cloudy daylight, unposed, with fine film grain and physically plausible detail. Landscape 4:3 composition with the main structure visible at center. No readable lettering, faces, logos, location markers, political material, dramatic destruction or suggestion of wrongdoing.
- Este cambio de interfaz no requiere ajustes de .env, migraciones o despliegue desde la sesión.
- Revisión visual en escritorio y móvil, sin desbordamiento horizontal. Pasaron 16 pruebas unitarias, ESLint, TypeScript y 24 casos funcionales de Playwright. Se verificó la búsqueda directa desde Inicio y la carga de imagen. Las dos capturas de control fueron temporales.

### Investigación ciudadana y exportación

- Público objetivo inicial como hipótesis: veedurías, periodistas locales y estudiantes de administración pública, derecho o datos. El flujo implementado pasa de un perfil a sus contratos filtrados por código exacto y a una descarga con fuentes que se puede compartir.
- Los perfiles muestran recuentos por modalidad y las cinco contrapartes más frecuentes con denominador. El CSV descarga una página de hasta 20 contratos con los filtros y el cursor vigentes. Los campos textuales que una hoja de cálculo podría interpretar como fórmulas se exportan como texto.
- Se retiró la imagen generada del sitio y la portada muestra buscador, alcance y rutas según lo que el usuario quiere comprobar. Se concilió un perfil de 13 contratos con la búsqueda y la suma por modalidad directamente en Neon.
- Se reutiliza SECOP II. La documentación de Colombia Compra Eficiente contempla análisis académico y control ciudadano. Una futura homologación territorial puede evaluarse con DIVIPOLA del DANE antes de agregar mapas o comparaciones municipales. Ningún cambio requiere credenciales nuevas ni editar .env.
- Validación: 17 pruebas unitarias, ESLint, TypeScript, build de producción y 28 pruebas Playwright en escritorio y móvil.

### Preparación de la ampliación territorial

- Se verificaron 34 etiquetas de origen para enero de 2026 mediante una consulta agrupada de SECOP II. La consulta pública independiente, sin credenciales, devolvió 1.545 filas de Caldas y 3.062 de Quindío para el 12–18 de enero.
- Se agregó una herramienta de inspección de solo lectura y el plan 9.1–9.5. El siguiente paso es separar los checkpoints y preparar la presentación de cobertura antes de publicar. Esta entrega no cargó contratos ni modificó Neon, .env o Vercel.
- Pasaron 17 pruebas unitarias, ESLint, TypeScript y el build de producción. También se comprobó que el script rechaza un mes inválido. Las rutas del portal no cambiaron.

### Importación SECOP II por territorio

- Se agregaron los alcances validados antioquia, caldas y quindio al CLI. Antioquia conserva su ventana, su checkpoint y el comportamiento por defecto de GitHub Actions. Caldas y Quindío usan claves distintas y la misma ventana del 12 al 18 de enero de 2026.
- La lectura verifica departamento, límites de fecha y cursor. Se completaron simulaciones contra SECOP II de 105 contratos en dos lotes por cada departamento nuevo y una lectura de cinco contratos en Antioquia. Todas fueron de solo lectura.
- La tarea 9.2 quedó EN VALIDACIÓN. Falta probar reanudación y reejecución con persistencia en una base aislada. Docker está instalado pero su motor local no respondió. No se aplicaron migraciones ni escrituras en Neon. No se necesitan credenciales o variables nuevas para los alcances.
- Pasaron 20 pruebas unitarias, ESLint, TypeScript y el build de producción.

### Diagnóstico inicial de almacenamiento

- Se midió Neon con una auditoría de solo lectura. PostgreSQL reportó 14.761.984 bytes y 5.000 contratos SECOP II en el piloto antioqueño. Esta medida complementa los 0,04 GB observados en el panel de Neon.
- Se agregó npm run db:storage y el plan de retención 10.1–10.3. La propuesta conserva una ventana explícita de detalle y evalúa agregados históricos, evidencia y exclusión de ventanas caducadas de la sincronización. No se borraron datos ni se agregaron credenciales.
- npm run db:storage se ejecutó correctamente contra Neon. Pasaron ESLint del script y la comprobación de tipos.

### Simulación de retención para SECOP II

- Se agregó npm run db:retention:preview con un corte excluyente validado y agregados por territorio. La consulta cuenta modificaciones, ejecución, procesos que perderían referencias y señales del portal que quedarían afectadas.
- En Neon, la simulación al 1 de febrero de 2026 arrojó 5.000 candidatos y cero restantes para Antioquia, con 104 modificaciones, 704 filas de ejecución, 43 procesos sin referencias y dos señales de modificaciones repetidas. Se rechazaron una fecha inválida y la opción de escritura.
- La tarea 10.2 queda EN VALIDACIÓN hasta medir crecimiento real en los lotes aislados. La simulación no cambia la cobertura publicada ni requiere nuevas variables de entorno.
- El corte al 1 de enero devolvió cero candidatos. Pasaron 20 pruebas unitarias, ESLint de los archivos modificados, TypeScript, build y cuatro casos de Playwright de riesgos y metodología.

### Optimización para Vercel Hobby

- Se activó revalidación de cinco minutos para cuatro resultados públicos de cardinalidad fija. Estadísticas y Riesgos comparten los datos del explorador de señales. El buscador reutiliza la cobertura y ejecuta en tiempo real las búsquedas por filtros.
- La descarga dejó de calcular cobertura y conserva una consulta de resultados. Se desactivó la precarga de fichas en los listados del buscador y de los directorios. No se añadieron dependencias, servicios ni variables.
- Se documentaron el seguimiento de CPU, invocaciones y transferencia, el tratamiento de datos cacheados al retirar cobertura y la revisión de elegibilidad antes de monetizar.
- En el build local contra Neon, Estadísticas hizo tres solicitudes en frío y cero al repetir. Riesgos reutilizó su caché con cero solicitudes. El buscador con cobertura caliente y el CSV hicieron una solicitud cada uno. Queda por medir CPU e invocaciones en Vercel.
- Pasaron 20 pruebas unitarias, ESLint, TypeScript, el build y 28 pruebas de Playwright en escritorio y móvil.

### Ensayo aislado de Caldas y Quindío

- Se aplicaron las migraciones en PGlite y se ejecutó el importador con datos oficiales reales. Caldas concilió 1.545 contratos y Quindío 3.062, todos únicos y sin descartes. Los dos alcances reanudaron tras el primer lote y la repetición no escribió filas. El checkpoint antioqueño quedó intacto.
- Los dos alcances añadieron 3.719.168 bytes de tamaño lógico local. Las URL pasaron la validación de dominio y ruta. Una solicitud HTTP automatizada a cada ficha de muestra devolvió 403 y queda por verificar la apertura de expedientes en navegador.
- Se completaron 9.2 y 9.3. El siguiente cambio del portal (9.4) es mostrar la cobertura por territorio y ventana. La auditoría de retención sigue en validación hasta contrastar el consumo con Neon. No se cambiaron código, esquema, .env ni despliegue.

### Cobertura territorial en el portal

- El buscador, Estadísticas y Riesgos presentan el total y las fechas extremas de firma por sede de la entidad. El buscador sugiere departamentos disponibles sin quitar el filtro de texto. Las fichas reflejan su propia sede o las sedes presentes en su muestra.
- Inicio conserva la generación estática y enlaza directamente a la cobertura efectiva. La consulta agrupada se comparte entre las tres páginas y se revalida a los cinco minutos. Estadísticas reutiliza esos resultados para su distribución departamental.
- La cobertura se calcula a partir de los contratos cargados. Los extremos de fecha pueden contener huecos. No se cargaron datos en Neon ni se cambió la configuración de Vercel.
- Pasaron 20 pruebas unitarias, ESLint, TypeScript, el build y 28 pruebas Playwright. En el servidor de producción local, Estadísticas y Riesgos realizaron cero solicitudes a Neon con caché caliente. El buscador y el CSV realizaron una cada uno.

### Control de espacio antes de publicar

- La ingesta SECOP II comprueba el espacio al arrancar y antes de confirmar cada lote de hasta 100 filas. Se reserva 1 MB bajo el corte operativo de 800.000.000 bytes. La comprobación solo corre durante la ingesta.
- Se simuló el umbral de 799.000.000 bytes en PGlite. Quedaron exactamente 100 contratos y el checkpoint del primer lote. Al restaurar la lectura normal del tamaño, la carga reanudó hasta 105 contratos únicos. Una prueba de Quindío también cargó 105 contratos únicos.
- La auditoría de solo lectura reportó 14.761.984 bytes lógicos y 5.000 contratos del piloto en Neon. Falta comprobar la versión con cobertura territorial en producción y contrastar con el panel antes de publicar Caldas y Quindío. Se documentó la secuencia en docs/DEPLOYMENT.md.
- Pasaron 21 pruebas unitarias, ESLint, TypeScript y el build. No se agregaron credenciales, escrituras en Neon ni cambios de Vercel.

### Menos escrituras durante la sincronización

- Los upserts de contratos y procesos SECOP II ahora comparan sus campos importados y omiten la actualización cuando coinciden. Los checkpoints conservan la misma semántica y transacción.
- Se probaron la relectura idéntica y las actualizaciones reales en PostgreSQL embebido. Los contratos eran de la fuente oficial y el proceso vinculado era una fixture identificada de prueba. Se compararon los identificadores de versión física antes y después de cada relectura, incluyendo un valor que pasó a nulo.
- No requirió cambios de esquema, variables ni servicios. No se publicaron Caldas y Quindío ni se escribieron datos en Neon.
- Pasaron 21 pruebas unitarias, ESLint, TypeScript y el build de producción.

### Verificación del portal antes de ampliar la cobertura

- Se agregó npm run portal:check para comparar los recuentos y fechas visibles en Contratos, Estadísticas y Riesgos contra un origen público. El comando verifica además un departamento cuando se indica, usa Playwright y no requiere acceso directo a Neon.
- Con el build de producción local, las tres rutas mostraron 5.000 contratos de Antioquia con firmas del 1 al 9 de enero de 2026. El comando rechazó Caldas, que todavía no figura, y un origen HTTP externo. La validación del despliegue público sigue pendiente de contar con su URL.
- No se escribieron datos en Neon ni se modificaron variables o la configuración de Vercel.
- Pasaron 21 pruebas unitarias, ESLint, TypeScript y el build de producción.

### Protección contra reingesta de periodos retirados

- La ingesta SECOP II valida el corte explícito antes de conectarse a PostgreSQL. Una ventana que empieza antes del corte queda bloqueada, aunque se pida reinicio. El corte está desactivado y retiene los alcances actuales.
- Se probó el inicio en el corte, la configuración desactivada, una fecha inválida y el rechazo de un reinicio que cruzaría el corte. Una vista previa de Antioquia consultó SECOP II sin abrir Neon.
- Se avanzó en 10.3. Queda validar el procedimiento de limpieza con respaldo, restauración y conciliación en una base aislada. No se borraron datos ni se cambió .env.
- Pasaron 24 pruebas unitarias, ESLint, TypeScript y el build de producción.

### Ensayo de limpieza y respaldo

- En una base PGlite aislada con datos de prueba, se ensayaron el rechazo por clave foránea, el retiro por lotes, la conservación de evidencia y procesos compartidos, y la reejecución sin nuevas filas retiradas.
- Dos lotes retiraron dos contratos, una modificación, una fila de ejecución y un proceso sin referencias restantes. El respaldo restauró las seis tablas y coincidió fila por fila con el estado inicial. SECOP I y el checkpoint no se modificaron.
- La tarea 10.3 quedó EN VALIDACIÓN. Sigue pendiente validar una restauración aislada en Neon y acordar los casos reales protegidos antes de cualquier retiro. No se cambió código, .env o Vercel ni se ejecutó la limpieza en Neon.

### Simulación con protección de evidencia

- La vista previa de SECOP II separa candidatos por fecha, elegibles y protegidos por al menos una señal vigente. Los conteos de dependencias y procesos se limitan al retiro simulado de los elegibles.
- En Neon, el corte del 1 de febrero dio 5.000 candidatos, dos protegidos y 4.998 elegibles. Los dos protegidos conservan 16 modificaciones. Con corte del 1 de enero hubo cero candidatos. No se activó ningún corte ni se modificaron datos.
- Las reglas de protección simuladas son un punto de partida. Queda acordar excepciones y validar un respaldo restaurable en Neon antes de aplicar un retiro real.
- Pasaron 24 pruebas unitarias, TypeScript y ESLint del script modificado.

### Navegación desde la cobertura territorial

- Los departamentos de la cobertura enlazan a búsquedas compartibles con sede exacta y límites de fecha según la primera y la última firma cargadas. La coincidencia exacta evita mezclar departamentos con nombres parecidos. El filtro de texto de búsquedas anteriores se conserva.
- Al seguir los enlaces, quedan visibles los filtros aplicados. La paginación y el CSV reutilizan los parámetros. La lista no precarga consultas y conserva la caché existente. EXPLAIN confirmó que el filtro exacto con fechas usa el índice secop_ii_contracts_pilot_cursor en Neon.
- No se publicaron nuevos contratos ni se modificaron variables o infraestructura.
- Pasaron 24 pruebas unitarias, ESLint, TypeScript, el build y 30 pruebas Playwright. Los recorridos de escritorio y móvil verificaron navegación desde Estadísticas, el filtro exacto y su propagación al CSV.

### Días con contratos en la cobertura territorial

- La cobertura del buscador, Estadísticas y Riesgos muestra días distintos con firmas cargadas y días calendario entre la primera y última fecha por sede. El indicador describe la distribución del piloto dentro del rango.
- El conteo se calcula en el agregado compartido, utiliza la misma revalidación de cinco minutos y no añade una consulta por ruta.
- No se cargaron datos, se agregaron variables o se desplegó el sitio.
- Se comprobó el cálculo de días con un hueco, varias firmas el mismo día y un rango de un día. Antioquia mostró 9 de 9 días en el rango del 1 al 9 de enero. Pasaron 24 pruebas unitarias, ESLint de los archivos modificados, TypeScript, el build y 12 pruebas Playwright.

### Desglose semanal de contratación por departamento

- Estadísticas muestra hasta ocho semanas calendario a partir de la última firma cargada. Agrupa por sede de la entidad y señala cuántos de los siete días tienen contratos en la muestra. Las filas enlazan al buscador con sede exacta y fechas de lunes a domingo.
- Se usa el lote SQL y la caché existentes de Estadísticas. Los enlaces de la tabla no precargan resultados y se comparte el constructor de URLs con la lista de cobertura territorial.
- El piloto conserva únicamente datos de Antioquia en Neon. El desglose no incorpora nuevas credenciales ni servicios.
- La consulta de solo lectura concilió 1.199 contratos y cuatro días observados del 29 de diciembre al 4 de enero, y 3.801 contratos y cinco días observados del 5 al 11 de enero. Pasaron 24 pruebas unitarias, ESLint de los archivos modificados, TypeScript, el build y ocho pruebas Playwright de Estadísticas y Contratos.

### Estadísticas y búsqueda por municipio

- Se incorporó en Estadísticas una distribución de hasta diez municipios, agrupados por municipio y departamento de registro de la entidad. Se conservan las etiquetas publicadas en SECOP II y se excluyen etiquetas vacías y No Definido del ranking.
- Cada fila enlaza al buscador con coincidencia exacta en ambos campos y sin precarga automática. La búsqueda de texto anterior sigue disponible y el filtro exacto se conserva al paginar o exportar. El agregado se incluye en el lote SQL y la caché existentes de Estadísticas.
- No se cambiaron registros de Neon, credenciales ni configuración de Vercel.
- Neon confirmó 2.401 contratos para Medellín, Antioquia, mediante el recuento exacto. Pasaron 24 pruebas unitarias, ESLint de los archivos modificados, TypeScript, build y el caso de Playwright de municipio en escritorio y móvil tras arrancar Next.js directamente.

### Conciliación territorial previa a publicar

- Se agregó npm run secop:reconcile para comparar, por ventana y departamento, el recuento actual en Socrata, el conteo local y el checkpoint de ingesta. El modo estricto exige que coincidan y que la ventana se haya agotado.
- La consulta de solo lectura confirmó 1.545 filas de fuente para Caldas y 3.062 para Quindío, cero contratos locales en ambos alcances y 14.761.984 bytes lógicos en Neon. El modo estricto rechazó el alcance aún vacío.
- El endpoint público de despliegues de GitHub devolvió 404. La verificación de Vercel sigue pendiente de conocer la URL pública del proyecto. No se modificaron datos, variables ni despliegues.

### Publicación inicial de Caldas y Quindío

- Se verificó la cobertura de Antioquia en el despliegue público de Vercel. Después, se cargaron Caldas y Quindío en ese orden, en lotes reanudables y con el control de espacio activo.
- El recuento de origen, PostgreSQL y el checkpoint coincidió en 1.545 contratos para Caldas y 3.062 para Quindío. Ambos checkpoints quedaron agotados. La ventana de firma fue del 12 al 18 de enero de 2026. Con los 5.000 contratos de Antioquia, SECOP II suma 9.607.
- PostgreSQL pasó de 14.761.984 a 18.481.152 bytes lógicos, un aumento de 3.719.168 bytes. Falta contrastar el consumo del proveedor en el panel de Neon. Se verificaron los CSV públicos de Caldas y Quindío con 20 contratos y enlaces SECOP por cada sede.
- Pasaron 24 pruebas unitarias, TypeScript y ESLint del nuevo comando. Se probó el modo estricto con una ventana incompleta real y con una ventana completa en PostgreSQL aislado. No se cambiaron credenciales ni la configuración de Vercel.
- Tras la revalidación de la caché, Contratos, Estadísticas y Riesgos mostraron los mismos tres departamentos, recuentos y fechas en Vercel.
- Se actualizó la aserción de Estadísticas que suponía nueve días en toda la base. Pasaron seis pruebas Playwright de estadísticas y filtros sobre el despliegue público, en escritorio y móvil.

### Evidencia contractual de Caldas y Quindío

- Se añadió el alcance territorial al importador de evidencia y una comprobación de espacio antes de escribir. Se conservó el comportamiento anterior cuando se omite --scope.
- Las vistas previas y la conciliación en Neon coincidieron para una muestra de 25 contratos por departamento. Se añadieron 21 modificaciones de Caldas y 34 de Quindío. Se añadieron 40 filas de ejecución de Quindío. Caldas devolvió cero filas de ejecución en la muestra consultada.
- Las fichas públicas de ejemplo respondieron HTTP 200. Se verificó la sección de modificaciones en ambos territorios y la ejecución en Quindío. Se ajustaron dos aserciones de navegador para admitir el crecimiento de la evidencia. No se agregaron variables, servicios ni cambios de despliegue.
- Pasaron 24 pruebas unitarias, TypeScript, ESLint del importador y diez pruebas Playwright de riesgos y estadísticas en el portal público.

### Cobertura de evidencia por departamento

- Riesgos muestra contratos con modificaciones cargadas frente al total de cada departamento, junto con el número de eventos. El desglose describe el alcance de la evidencia para interpretar señales.
- Una consulta agrupada sustituye los dos agregados globales. La vista conserva la revalidación de cinco minutos y los totales se derivan de los grupos.
- La conciliación de solo lectura dio Antioquia 66 de 5.000 contratos y 104 eventos, Caldas 14 de 1.545 y 21 eventos, Quindío 21 de 3.062 y 34 eventos. No se modificaron Neon, variables ni Vercel en esta iteración.
- Pasaron 24 pruebas unitarias, ESLint de los archivos modificados, TypeScript, el build y diez pruebas Playwright de Riesgos y Estadísticas.

### Ampliación a Risaralda

- Se agregó el alcance Risaralda a SECOP II para firmas del 12 al 18 de enero de 2026. La consulta oficial devolvió 2.956 filas.
- El ensayo aislado cargó 2.956 IDs únicos con enlaces de ruta oficial, reanudó tras el primer lote y repitió sin escrituras. Conservó el checkpoint de Antioquia.
- Se cargó y concilió la misma ventana en Neon. La fuente, los contratos almacenados y el checkpoint agotado coincidieron en 2.956. El total de SECOP II llegó a 12.563 en cuatro departamentos.
- PostgreSQL pasó de 18.497.536 a 20.176.896 bytes de tamaño lógico, un incremento de 1.679.360 bytes. Se usó el control de almacenamiento existente. La muestra de Risaralda comparte fechas con Caldas y Quindío. No se cambiaron credenciales, configuración ni código del despliegue.
- Contratos, Estadísticas y Riesgos mostraron las mismas fechas y recuentos para Risaralda en Vercel. El CSV público devolvió 20 contratos de Risaralda y enlaces a SECOP. Pasaron 24 pruebas unitarias.
- Pasaron TypeScript y ESLint de los archivos modificados.

### Evidencia contractual de Risaralda

- Se revisaron los primeros 25 contratos de la ventana del 12 al 18 de enero de 2026. La vista previa y la carga acotada coincidieron en 12 modificaciones y cero filas de ejecución. Se verificó en Neon que las modificaciones corresponden a ocho contratos de Risaralda.
- La ficha pública CO1.PCCNTR.8823090 respondió HTTP 200 con la sección de modificaciones poblada. PostgreSQL reportó 20.193.280 bytes lógicos después de la carga, 16.384 bytes más que la medición anterior.
- La muestra abarca 25 de los 2.956 contratos de Risaralda. Se reutilizó el importador existente y no cambió el código, .env o la configuración de Vercel.

### Continuación de la ingesta de evidencia

- El importador devuelve nextAfter e incorpora --after para avanzar por fecha de firma e identificador. Rechaza el cursor de otro alcance y conserva el presupuesto por tanda.
- Se probó una primera página y una segunda página de Risaralda en vista previa, así como el rechazo en Quindío. Se cargó la segunda tanda, con 12 modificaciones adicionales y cero filas de ejecución en esos 25 contratos.
- La conciliación verificó los límites de las dos tandas y 24 modificaciones en 14 de los primeros 50 contratos revisados. La ficha pública CO1.PCCNTR.8801719 mostró las modificaciones de la segunda tanda. El próximo cursor es CO1.PCCNTR.8833497. No se cambiaron credenciales ni el despliegue.
- Se verificó también el final con cero contratos y nextAfter nulo. Pasaron 24 pruebas unitarias, TypeScript y ESLint del importador.

### Vista previa siguiente de evidencia y almacenamiento

- Con la conexión local y sin `--apply`, la siguiente tanda de Risaralda encontró 25 contratos, 22 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8833481`.
- La auditoría de solo lectura reportó 20.193.280 bytes de tamaño lógico PostgreSQL. Este valor no sustituye la métrica de consumo del proveedor Neon.
- No se escribieron datos en Neon ni se expusieron valores de `.env`. No se requieren claves API nuevas.

### Upserts idempotentes para evidencia

- Se extrajo la comparación `IS DISTINCT FROM` a un helper compartido por los importadores de contratos, procesos y evidencia.
- Las modificaciones y filas de ejecución existentes ya no generan una actualización cuando todos los campos importados coinciden, incluyendo valores nulos. Esto reduce escrituras y versiones físicas innecesarias en Neon.
- No se conectó ni escribió Neon, no se modificaron `.env` o Vercel y no se necesitaron claves nuevas. Los cambios permanecen locales, sin commit ni push.
- Pasaron 26 pruebas unitarias, ESLint, TypeScript y el build de producción con Node.js 22.23.5.

### Optimización de lectura de evidencia

- Las consultas de modificaciones y ejecución se ejecutan en paralelo dentro de cada bloque de diez contratos. Se mantiene la misma cantidad de solicitudes, la validación de filas y el límite de lotes; no se aumentó la concurrencia entre bloques.
- Una vista previa posterior de Risaralda procesó 25 contratos, encontró 34 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8840428`. No se aplicaron escrituras.
- Pasaron 26 pruebas unitarias, ESLint y TypeScript en Node.js 22.23.5.

### Siguiente vista previa de evidencia

- En Risaralda, continuar desde `CO1.PCCNTR.8840428` devolvió 25 contratos, 25 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8829300`.
- La consulta fue solo de lectura; no se pasó `--apply` ni se modificaron datos de Neon.

### Vista previa de evidencia de Risaralda

- Continuar desde `CO1.PCCNTR.8829300` devolvió 25 contratos, 31 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8846444`.
- La consulta fue de solo lectura y no se aplicaron escrituras en Neon.

### Siguiente vista previa de evidencia de Risaralda

- Continuar desde `CO1.PCCNTR.8846444` devolvió 25 contratos, 30 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8821315`.
- La consulta fue de solo lectura y no se aplicaron escrituras en Neon.

### Continuación de la vista previa de Risaralda

- Continuar desde `CO1.PCCNTR.8821315` devolvió 25 contratos, 25 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8801603`.
- La consulta fue de solo lectura y no se aplicaron escrituras en Neon.

### Vista previa de evidencia de Risaralda

- Continuar desde `CO1.PCCNTR.8801603` devolvió 25 contratos, 31 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8844126`.
- La consulta fue de solo lectura y no se aplicaron escrituras en Neon.

### Continuación de la vista previa de Risaralda
- Continuar desde `CO1.PCCNTR.8844126` devolvió 25 contratos, 24 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8823987`.
- La consulta fue de solo lectura y no se aplicaron escrituras en Neon.

### Estado de la continuación siguiente

- La ejecución preparada para continuar desde `CO1.PCCNTR.8823987` no pudo iniciarse en esta revisión: faltaban las dependencias restauradas en la worktree y no estaba disponible `.env`.
- No se pasó `--apply`, no se consultó Neon ni se escribió información. No se requiere una variable nueva; la ejecución con base local necesitará `DATABASE_URL` en el entorno correspondiente.
- Tras instalar dependencias y configurar `DATABASE_URL`, el siguiente comando acotado puede continuar sin escrituras:
  `npm run secop:evidence -- --scope=risaralda --after=CO1.PCCNTR.8823987 --limit=25`

### Caché de directorios y fichas

- La utilidad compartida de agregados públicos acepta ahora argumentos de caché y conserva el TTL de 300 segundos.
- Directorios, perfiles y fichas reutilizan consultas públicas durante cinco minutos, reduciendo solicitudes repetidas a Neon en Vercel Free/Hobby.
- Se añadió una prueba unitaria enfocada a la propagación de argumentos y el TTL. La primera ejecución descubrió que el test no esperaba su promesa y verificaba metadatos sobre el wrapper en vez de sobre la llamada a `unstable_cache`; se corrigió.

### Vista previa de evidencia de Risaralda reanudada

- Desde `CO1.PCCNTR.8823987`, la vista previa de solo lectura devolvió 25 contratos, 30 modificaciones y 48 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8805778`.
- La salida confirmó `wrote: false`; no se pasó `--apply`, no se aplicaron migraciones ni se escribieron datos en Neon.
- La prueba `tests/unit/public-aggregate-cache.test.ts` pasó (1/1). `npm run typecheck` pasó y ESLint focalizado no reportó problemas.
- `npm ci` completó con 416 paquetes en 19 minutos; los logs mostraron revalidación lenta del registro npm y una extracción larga. No se imprimieron valores del entorno.

### Continuación de evidencia y validación de retención

- Desde `CO1.PCCNTR.8805778`, la vista previa SECOP II de Risaralda devolvió 25 contratos, 23 modificaciones y 91 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8848055`; `wrote: false`.
- La simulación de retención de solo lectura con `--before=2026-02-01` contó 12.563 candidatos, 6 protegidos por señales vigentes y 12.557 elegibles. Al retirar hipotéticamente los elegibles, 60 procesos perderían todas sus referencias. Los elegibles incluyen 147 modificaciones y 744 filas de ejecución.
- La auditoría midió 20.193.280 bytes de tamaño lógico PostgreSQL y 12.563 contratos SECOP II en cuatro departamentos. No equivale al almacenamiento facturable de Neon. No se borraron datos ni se aplicaron migraciones.
- Pasaron 7 pruebas unitarias de retención y presupuesto; ESLint focalizado también pasó. La retención 10.2 continúa EN VALIDACIÓN hasta medir crecimiento real por lote y contrastar el consumo con la consola de Neon.

### Siguiente vista previa de evidencia de Risaralda

- Desde `CO1.PCCNTR.8848055`, la consulta de solo lectura devolvió 25 contratos, 18 modificaciones y 67 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8842195`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8842195`, la consulta de solo lectura devolvió 25 contratos, 46 modificaciones y 1 fila de ejecución. El cursor siguiente es `CO1.PCCNTR.8854511`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8854511`, la consulta de solo lectura devolvió 25 contratos, 39 modificaciones y 43 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8840184`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.

### Vista previa de evidencia de Risaralda

- Desde `CO1.PCCNTR.8840184`, la consulta de solo lectura devolvió 25 contratos, 38 modificaciones y 6 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8855657`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8855657`, la consulta de solo lectura devolvió 25 contratos, 36 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8836915`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8836915`, la consulta de solo lectura devolvió 25 contratos, 34 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8852630`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La cuenta activa de GitHub se verificó como `Andr3sPA`, no como la solicitada `penaAndres`; no se abrió ni publicó un PR bajo otra cuenta.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8852630`, la consulta de solo lectura devolvió 25 contratos, 33 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8846445`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La tarea 9.5 continúa en progreso. La siguiente vista previa puede seguir desde el cursor reportado; 10.2/10.3 siguen pendientes de medición real de crecimiento o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8846445`, la vista previa de solo lectura devolvió 25 contratos, 21 modificaciones y 24 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8839055`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La cuenta activa de GitHub se verificó como `Andr3sPA`; no hay una PR abierta para esta rama. La tarea 9.5 sigue en progreso y 10.2/10.3 requieren medición de almacenamiento en Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8839055`, la vista previa de solo lectura devolvió 25 contratos, 32 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8856089`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- El avance seguro disponible sigue siendo continuar 9.5 con vistas previas limitadas. Las tareas 10.2/10.3 no pueden cerrarse sin contrastar crecimiento con Neon o validar la retención en una base aislada; no se realizaron cambios remotos ni borrados.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8856089`, la vista previa de solo lectura devolvió 25 contratos, 34 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8861200`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#21) ya está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8861200`, la vista previa de solo lectura devolvió 25 contratos, 29 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8865187`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#22) ya está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8865187`, la vista previa de solo lectura devolvió 25 contratos, 39 modificaciones y 46 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8872399`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#23) ya está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8872399`, la vista previa de solo lectura devolvió 25 contratos, 24 modificaciones y 3 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8854558`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#24) ya está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8854558`, la vista previa de solo lectura devolvió 25 contratos, 22 modificaciones y 24 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8863197`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#25) ya está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8863197`, la vista previa de solo lectura devolvió 25 contratos, 35 modificaciones y 18 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8870789`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#26) ya está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8870789`, la vista previa de solo lectura devolvió 25 contratos, 19 modificaciones y 12 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8821668`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#27) ya está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8821668`, la vista previa de solo lectura devolvió 25 contratos, 23 modificaciones y 85 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8854978`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#28) está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8854978`, la vista previa de solo lectura devolvió 25 contratos, 36 modificaciones y 6 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8873611`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#29), creada por `crazyturtleseven-arch`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8873611`, la vista previa de solo lectura devolvió 25 contratos, 31 modificaciones y 4 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8873509`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#30), creada por `crazyturtleseven-arch`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8873509`, la vista previa de solo lectura devolvió 25 contratos, 38 modificaciones y 6 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8872495`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#31), creada por `crazyturtleseven-arch`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8872495`, la vista previa de solo lectura devolvió 25 contratos, 41 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8870747`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#32), creada por `crazyturtleseven-arch`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8870747`, la vista previa de solo lectura devolvió 25 contratos, 33 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8880497`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#33), creada por `crazyturtleseven-arch`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8880497`, la vista previa de solo lectura devolvió 25 contratos, 30 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8824582`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#34), creada por `sevencallturtle-ops`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8824582`, la vista previa de solo lectura devolvió 25 contratos, 31 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8884741`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#35), creada por `sevencallturtle-ops`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8884741`, la vista previa de solo lectura devolvió 25 contratos, 26 modificaciones y 24 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8887817`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#36), creada por `sevencallturtle-ops`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8887817`, la vista previa de solo lectura devolvió 25 contratos, 32 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8857691`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#37), creada por `sevencallturtle-ops`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8857691`, la vista previa de solo lectura devolvió 25 contratos, 23 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8871229`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#38), creada por `sevencallturtle-ops`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8871229`, la vista previa de solo lectura devolvió 25 contratos, 19 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8854587`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#39), creada por `Andr3sYah`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8854587`, la vista previa de solo lectura devolvió 25 contratos, 6 modificaciones y 24 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8889606`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#40), creada por `Andr3sYah`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8889606`, la vista previa de solo lectura devolvió 25 contratos, 14 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8854412`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#41), creada por `Andr3sYah`, está fusionada. La actualización de seguimiento de este lote se publicó en la PR #42, también fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8854412`, la vista previa de solo lectura devolvió 25 contratos, 17 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8847558`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#42), creada por `Andr3sYah`, está fusionada. La actualización de seguimiento de este lote se publicó en la PR #43, también fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8847558`, la vista previa de solo lectura devolvió 25 contratos, 10 modificaciones y 30 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8849221`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#43), creada por `Andr3sYah`, está fusionada. La actualización de seguimiento de este lote se publicó en la PR #44, también fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8849221`, la vista previa de solo lectura devolvió 25 contratos, 40 modificaciones y 6 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8858320`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#44), creada por `Andr3sYah`, está fusionada. La actualización de seguimiento de este lote se publicó en la PR #45, también fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8858320`, la vista previa de solo lectura devolvió 25 contratos, 29 modificaciones y 54 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8892703`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#45), creada por `Andr3sYah`, está fusionada. La actualización de seguimiento de este lote se publicó en la PR #46, también fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8892703`, la vista previa de solo lectura devolvió 25 contratos, 25 modificaciones y 4 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8894810`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#46), creada por `Andr3sYah`, está fusionada. La actualización de seguimiento de este lote se publicó en la PR #47, también fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8894810`, la vista previa de solo lectura devolvió 25 contratos, 31 modificaciones y cero filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8844698`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#47), creada por `Andr3sYah`, está fusionada. La actualización de seguimiento de este lote se publicó en la PR #48, también fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8844698`, la vista previa de solo lectura devolvió 25 contratos, 20 modificaciones y 22 filas de ejecución. El cursor siguiente es `CO1.PCCNTR.8855072`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#48), creada por `Andr3sYah`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8855072`, la vista previa de solo lectura devolvió 25 contratos, 29 modificaciones y 12 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8843808`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#49), creada por `Andr3sYah`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8843808`, la vista previa de solo lectura devolvió 25 contratos, 25 modificaciones y 30 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8857322`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#50), creada por `YahooAcoooount`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8857322`, la vista previa de solo lectura devolvió 25 contratos, 25 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8893561`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#51), creada por `YahooAcoooount`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8893561`, la vista previa de solo lectura devolvió 25 contratos, 33 modificaciones y 19 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8898398`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#52), creada por `YahooAcoooount`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8898398`, la vista previa de solo lectura devolvió 25 contratos, 13 modificaciones y 24 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8901865`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#53), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8901865`, la vista previa de solo lectura devolvió 25 contratos, 29 modificaciones y 12 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8904790`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#54), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8904790`, la vista previa de solo lectura devolvió 25 contratos, 11 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8867331`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#55), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8867331`, la vista previa de solo lectura devolvió 25 contratos, 26 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8894794`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#56), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8894794`, la vista previa de solo lectura devolvió 25 contratos, 15 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8858399`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#57), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8858399`, la vista previa de solo lectura devolvió 25 contratos, 28 modificaciones y 12 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8899763`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#58), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8899763`, la vista previa de solo lectura devolvió 25 contratos, 30 modificaciones y 36 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8913150`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#59), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8913150`, la vista previa de solo lectura devolvió 25 contratos, 28 modificaciones y 12 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8896519`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#60), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8896519`, la vista previa de solo lectura devolvió 25 contratos, 28 modificaciones y 24 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8897970`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#61), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8897970`, la vista previa de solo lectura devolvió 25 contratos, 42 modificaciones y 91 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8891622`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#62), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8891622`, la vista previa de solo lectura devolvió 25 contratos, 18 modificaciones y 11 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8914976`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#63), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8914976`, la vista previa de solo lectura devolvió 25 contratos, 14 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8897920`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#64), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8897920`, la vista previa de solo lectura devolvió 25 contratos, 20 modificaciones y 25 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8886421`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#65), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8886421`, la vista previa de solo lectura devolvió 25 contratos, 20 modificaciones y 12 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8921112`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#66), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8921112`, la vista previa de solo lectura devolvió 25 contratos, 15 modificaciones y 36 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8904578`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#67), creada por `andreswokbanco`, está fusionada. La tarea 9.5 continúa con vistas previas seguras; 10.2/10.3 siguen pendientes de mediciones reales de Neon o validación en una base aislada.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8904578`, la vista previa de solo lectura devolvió 25 contratos, 20 modificaciones y 24 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8896792`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8896792`, la vista previa de solo lectura devolvió 25 contratos, 24 modificaciones y 7 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8918756`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8918756`, la vista previa de solo lectura devolvió 25 contratos, 20 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8760589`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8760589`, la vista previa de solo lectura devolvió 25 contratos, 17 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8921838`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8921838`, la vista previa de solo lectura devolvió 25 contratos, 24 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8913295`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- Se usó el archivo de entorno proporcionado solo para esta lectura; no se copió al repositorio. El `.env` del repositorio está excluido por `.gitignore`.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8913295`, la vista previa de solo lectura devolvió 25 contratos, 9 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8898181`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#73) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8898181`, la vista previa de solo lectura devolvió 25 contratos, 15 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8893633`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#74) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8893633`, la vista previa de solo lectura devolvió 25 contratos, 33 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8930409`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#75) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8930409`, la vista previa de solo lectura devolvió 25 contratos, 18 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8901328`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#76) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8901328`, la vista previa de solo lectura devolvió 25 contratos, 32 modificaciones y 63 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8913112`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#77) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8913112`, la vista previa de solo lectura devolvió 25 contratos, 21 modificaciones y 66 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8892013`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#78) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8892013`, la vista previa de solo lectura devolvió 25 contratos, 28 modificaciones y 61 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8928014`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#79) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8928014`, la vista previa de solo lectura devolvió 25 contratos, 18 modificaciones y 6 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8810567`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#80) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8810567`, la vista previa de solo lectura devolvió 25 contratos, 15 modificaciones y 17 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8913852`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#81) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8913852`, la vista previa de solo lectura devolvió 25 contratos, 32 modificaciones y 51 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8916469`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#82) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8916469`, la vista previa de solo lectura devolvió 25 contratos, 15 modificaciones y 71 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8927790`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#83) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8927790`, la vista previa de solo lectura devolvió 25 contratos, 16 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8914382`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#84) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8914382`, la vista previa de solo lectura devolvió 25 contratos, 23 modificaciones y 12 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8872038`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#85) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8872038`, la vista previa de solo lectura devolvió 25 contratos, 26 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8917745`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#86) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8917745`, la vista previa de solo lectura devolvió 25 contratos, 34 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8851222`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#87) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8851222`, la vista previa de solo lectura devolvió 25 contratos, 18 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8943489`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#88) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8943489`, la vista previa de solo lectura devolvió 25 contratos, 22 modificaciones y 68 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8943796`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#89) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8943796`, la vista previa de solo lectura devolvió 25 contratos, 15 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8933641`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#90) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8933641`, la vista previa de solo lectura devolvió 25 contratos, 20 modificaciones y 12 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8935888`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#91) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8935888`, la vista previa de solo lectura devolvió 25 contratos, 15 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8947942`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#92) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8947942`, la vista previa de solo lectura devolvió 25 contratos, 23 modificaciones y 33 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8913830`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#93) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8913830`, la vista previa de solo lectura devolvió 25 contratos, 20 modificaciones y 73 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8941353`.
- La salida confirmó `wrote: false`; no se usó `--apply`, no se aplicaron migraciones ni hubo escrituras en Neon.
- La PR anterior de seguimiento (#94) estaba fusionada antes de esta continuación.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8907438`, la vista previa devolvió 25 contratos, 24 modificaciones y 7 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8940394`; la salida confirmó `wrote: false`.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8940394`, la vista previa devolvió 25 contratos, 23 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8932024`; la salida confirmó `wrote: false`.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8932024`, la vista previa devolvió 25 contratos, 26 modificaciones y 11 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8949895`; la salida confirmó `wrote: false`.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8949895`, la vista previa devolvió 25 contratos, 30 modificaciones y 55 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8923770`; la salida confirmó `wrote: false`.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8923770`, la vista previa devolvió 25 contratos, 34 modificaciones y 6 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8900998`; la salida confirmó `wrote: false`.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8900998`, la vista previa devolvió 25 contratos, 15 modificaciones y 25 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8928191`; la salida confirmó `wrote: false`.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8928191`, la vista previa devolvió 25 contratos, 24 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8952704`; la salida confirmó `wrote: false`.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8952704`, la vista previa de solo lectura devolvió 25 contratos, 21 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8894193`; la salida confirmó `wrote: false`. No se usó `--apply` ni se ejecutaron migraciones.

### Rendimiento de la navegación y la paginación

- Se desactivó la precarga de destinos dinámicos en la portada y la navegación principal. El buscador y el CSV comparan fecha e ID como una tupla para que PostgreSQL pueda localizar el cursor con el índice territorial existente.
- Con 12.000 filas sintéticas en PGlite, ambos órdenes devolvieron las mismas filas antes y después, incluidos empates de fecha. `EXPLAIN ANALYZE` pasó de descartar 6.005 filas en ascendente y 5.996 en descendente a usar el cursor como condición del índice.
- En Node 22.23.5 pasaron 27 pruebas unitarias, ESLint, TypeScript y el build de producción. Pasaron 16 casos Playwright en escritorio y móvil con Chromium del sistema. Los otros 16 requieren los datos del piloto en Neon.
- La vista previa desde `CO1.PCCNTR.8894193` sigue pendiente porque este entorno carece de `DATABASE_URL`. No se requieren variables nuevas ni migraciones para este cambio.

### Agregado territorial de modificaciones en Riesgos

- El agregado cuenta las modificaciones por contrato antes de calcular la cobertura por departamento. En PGlite, con 12.000 contratos y 36.000 modificaciones sintéticas, la unión intermedia pasó de 45.000 a 12.000 filas. Coincidieron los tres recuentos por departamento, incluido uno sin modificaciones.
- Pasaron 27 pruebas unitarias, ESLint, TypeScript, el build de producción con Node 22.23.5 y 16 casos de Playwright en escritorio y móvil. Los otros 16 casos y la vista previa de Risaralda requieren `DATABASE_URL` de solo lectura. No se cambió el esquema ni la caché de cinco minutos.

### Disponibilidad del buscador y validación de cursores

- Desde `main` con el PR #105 fusionado, Contratos carga la cobertura y los resultados en paralelo y puede mostrar cada parte si la otra falla. Mantiene visible la cobertura cuando los filtros son inválidos y evita lanzar la consulta de resultados en ese caso.
- El buscador y el CSV rechazan cursores con fechas u horas imposibles antes de consultar PostgreSQL. Los enlaces para limpiar filtros y avanzar de página esperan a que el usuario los active antes de solicitar el destino.
- Pasaron 27 pruebas unitarias, ESLint, TypeScript, el build de producción con Node 22.23.5 y 16 casos de Playwright. Se omitieron los 16 casos que requieren datos de Neon. Se intentó relanzar la vista previa de Risaralda desde `CO1.PCCNTR.8894193`, pero faltaba `.env` con `DATABASE_URL` y el comando no obtuvo un lote.

### Cobertura territorial tras un corte simulado

- Sobre `main` con el PR #106 fusionado, la simulación de retención (10.2) incorpora la primera y última firma que quedarían por departamento. El mismo agregado calcula el número de contratos restantes y devuelve fechas nulas si el corte deja un departamento vacío.
- En PGlite se ejecutó la consulta del script para verificar un departamento que perdería todos sus contratos, otro sin candidatos y otro con un contrato antiguo protegido por una señal y una firma en la fecha del corte. La simulación sigue siendo de solo lectura y la política de retención continúa en validación.
- Pasaron 27 pruebas unitarias, ESLint, TypeScript y el build de producción con Node 22.23.5. Pasaron 16 pruebas Playwright y se omitieron las 16 que requieren Neon. La validación con el piloto real sigue pendiente de `DATABASE_URL`.

### Simulación de retención por departamento

- La opción `--department` acota por sede exacta los candidatos y la cobertura resultante. Los procesos se comprueban contra todos los contratos para preservar las referencias de otros departamentos.
- En PGlite se comprobó la consulta global, dos alcances exactos, un alcance sin coincidencias y la conservación de un proceso compartido entre Caldas y Risaralda. El CLI rechazó un departamento vacío antes de conectar.
- Pasaron 27 pruebas unitarias, ESLint, TypeScript y el build de producción con Node 22 y 16 casos Playwright. Se omitieron 16 casos que requieren Neon. El `.env` está disponible. La política de red del entorno impide acceder a Neon y Datos.gov.co, por lo que siguen pendientes las comprobaciones con el piloto real.

### Exportación de la simulación de retención

- Desde main con el PR #108 fusionado, el comando admite `--json` para guardar el corte, el alcance y los resultados y comparar corridas. Se conserva la salida de tabla por defecto.
- Se verificó el formato JSON del CLI con una respuesta simulada del cliente de PostgreSQL. Pasaron 27 pruebas unitarias, ESLint, TypeScript y el build con Node 22. No se modificó la consulta ni se realizaron escrituras en Neon.

- Se añadieron tres pruebas de regresión del CLI para la salida JSON global y territorial, la parametrización del departamento y el rechazo de un corte inválido antes de consultar PostgreSQL. Pasaron las 30 pruebas unitarias, ESLint, TypeScript y el build con Node 22.

### Descarga CSV con menos datos de PostgreSQL

- La descarga consulta solo las columnas que exporta y pide hasta 20 filas. El buscador conserva el objeto contractual y solicita una fila adicional para detectar la siguiente página.
- Se comparó el SQL generado: la descarga conserva los filtros, el orden y el cursor del buscador, incluida la búsqueda por objeto. Pasaron 30 pruebas unitarias, ESLint, TypeScript y el build de producción con Node 22.

### Corte de retención en la ingesta de evidencia

- El importador de evidencia SECOP II aplica el corte de retención en modo escritura. Rechaza los alcances vencidos y, para cargas sin alcance, usa el mismo límite de firma al buscar el cursor y seleccionar contratos. La vista previa sigue disponible antes del corte y la política continúa desactivada.
- Pasaron 33 pruebas unitarias, incluida la verificación del SQL enviado a PostgreSQL en ambos modos, ESLint, TypeScript y el build con Node 22. Las pruebas usaron un cliente simulado y no escribieron en Neon.

### Estadísticas mensuales a partir del recuento diario

- Estadísticas agrupa por fecha de firma y obtiene los totales mensuales de esos mismos recuentos. El lote SQL tiene una consulta menos y el formato de fecha se aplica a los grupos diarios.
- PGlite confirmó que los desgloses coinciden con las consultas anteriores al cambiar de año, con varias firmas el mismo día y con un mes sin firmas. Pasaron 33 pruebas unitarias, ESLint, TypeScript y el build de producción con Node 22.

### Navegación por fecha desde Estadísticas

- Los recuentos por día y por mes de firma enlazan al buscador con el rango completo del periodo. Los enlaces comparten los filtros de fecha existentes, no precargan resultados y permiten exportar el mismo periodo desde el buscador.
- Las pruebas verifican el rango de un día, febrero bisiesto y no bisiesto, y diciembre al cambiar de año.
- Pasaron 37 pruebas unitarias, ESLint, TypeScript, build de producción con Node 22 y 16 casos Playwright. Los 16 casos que requieren Neon se omitieron.

### Corrección de filtros de fecha y valor

- Contratos conserva los valores editables cuando un filtro no pasa la validación y da un mensaje específico si las fechas o los importes están invertidos.
- El buscador y el CSV rechazan los rangos de importes invertidos antes de consultar PostgreSQL. La comparación conserva hasta 18 dígitos enteros y seis decimales, incluso cuando ambos valores producirían el mismo número de punto flotante.
- Pasaron 38 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 16 pruebas Playwright en escritorio y móvil. Las otras 16 requieren Neon.

### Volver a la primera página de Contratos

- La navegación de resultados permite quitar el cursor sin perder los filtros ni el orden. Si llega un cursor inválido y los demás filtros son válidos, el buscador explica el error y ofrece el mismo enlace sin consultar los resultados de esa página.
- Pasaron 38 pruebas unitarias, ESLint, TypeScript, build de producción con Node 22 y 18 casos Playwright. Se omitieron 16 casos que requieren Neon.

### Validación de la descarga CSV

- La descarga procesa los parámetros en una sola pasada y conserva el rechazo de filtros repetidos. Las respuestas 400 para rangos de fechas o importes invertidos explican qué corregir con el mismo mensaje que el formulario.
- Pasaron 38 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 20 casos Playwright. Se omitieron los 16 casos que requieren Neon.

### Recuentos y muestras de Riesgos en la misma consulta

- Riesgos calcula el total de cada regla en la misma consulta que lista sus primeras 20 coincidencias. El lote de PostgreSQL pasa de cinco consultas a tres y conserva el orden, la evidencia visible y el recuento de cero cuando no hay resultados.
- PGlite confirmó la equivalencia con más de 20 coincidencias y con cero, para ambas reglas. Pasaron 38 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 20 pruebas Playwright. Se omitieron 16 casos que requieren Neon.

### Agregación diaria para la cobertura semanal

- Estadísticas agrupa las firmas por sede y día antes de resumir las ocho semanas. El recuento semanal usa el número de días agrupados y la suma de sus contratos.
- PGlite confirmó los resultados con una base vacía, días repetidos, el límite de ocho semanas y un cambio de domingo a lunes. En esa prueba el plan dejó de ordenar las 12.565 firmas incluidas y ordenó únicamente las tres filas resultantes.
- Pasaron 38 pruebas unitarias, ESLint, TypeScript, el build de producción con Node 22 y 20 pruebas Playwright. Se omitieron 16 casos que requieren Neon.

### Agregación diaria de la cobertura territorial compartida

- La cobertura de Contratos, Estadísticas y Riesgos agrupa primero por departamento y día. Conserva los totales, los días observados y calendario, y la precisión de la primera y última firma.
- Se ejecutó el SQL generado por Drizzle en PGlite. Coincidieron los resultados en una base vacía y con días repetidos, huecos y firmas con milisegundos. En la muestra poblada, el plan pasó de ordenar 12.502 firmas a ordenar dos filas finales.
- Pasaron 38 pruebas unitarias, ESLint, TypeScript, build de producción con Node 22 y 20 casos Playwright. Se omitieron los 16 casos que requieren Neon.

### Consulta de contratos de una relación recurrente

- Estadísticas enlaza cada pareja con códigos válidos a una búsqueda exacta por entidad y proveedor. El buscador conserva ambos filtros al paginar y al descargar el CSV de la página. Los enlaces de relaciones cargan el destino cuando se activan.
- Se verificó el HTML con datos de prueba y se añadió una comprobación de navegador del recorrido hasta el CSV. Pasaron 38 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 20 casos Playwright. Se omitieron los 18 casos que requieren Neon, incluido el recorrido nuevo.

### Consulta compartida de relaciones

- Estadísticas obtiene los dos listados de relaciones en una consulta y reutiliza los recuentos por pareja. Calcula la modalidad más frecuente solo para las diez parejas que pueden aparecer en el listado.
- La consulta anterior y la nueva devolvieron los mismos listados en PGlite con una base vacía y con 12.501 contratos sintéticos, incluidos proveedores vacíos y modalidades nulas. En la muestra, el agregado de modalidad pasó de 2.257 parejas a diez.
- Pasaron 38 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 20 pruebas Playwright. Se omitieron 18 casos que requieren Neon.

### Recuperación de páginas en Entidades y Proveedores

- Los directorios ofrecen volver a la primera página conservando el término de búsqueda. Un cursor inválido muestra un mensaje específico y el enlace de recuperación si el término es válido. La paginación espera la interacción antes de cargar el destino.
- Pasaron 38 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 22 pruebas Playwright, incluida la recuperación en ambos directorios en escritorio y móvil. Se omitieron 18 casos que requieren Neon.

### Una sola consulta para los perfiles públicos

- Los perfiles de Entidades y Proveedores filtran sus contratos una vez y reutilizan ese conjunto para el resumen, las modalidades, las contrapartes y los contratos recientes.
- PostgreSQL aislado verificó la equivalencia para una entidad, un proveedor y un código sin registros, con 12.500 contratos sintéticos. El plan mostró un solo recorrido de la tabla base por perfil.
- Pasaron 38 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 22 pruebas Playwright. Se omitieron 18 casos que requieren Neon.

### Caché acotada en los directorios

- Entidades y Proveedores conservan la caché de cinco minutos en sus portadas sin filtros, con dos claves fijas. Las páginas posteriores y búsquedas consultan PostgreSQL directamente. Esto evita escrituras de caché por entradas arbitrarias a cambio de repetir la consulta cuando se repite una búsqueda.
- La prueba confirma que filtros y cursores llegan a PostgreSQL sin crear claves persistentes. Pasaron 39 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 22 pruebas Playwright. Se omitieron 18 casos que requieren Neon.

### Orden de la evidencia contractual

- Las fichas muestran primero las modificaciones y registros de ejecución con fecha más reciente. Los registros sin fecha siguen siendo visibles si quedan dentro del límite de diez. Se versionó la clave de caché para aplicar el orden actualizado.
- Se ejecutó la consulta de Drizzle en PostgreSQL aislado con nulos, empates y más de diez filas por tipo. Pasaron 39 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 22 pruebas Playwright. Se omitieron 18 casos que requieren Neon.

### Cobertura territorial independiente en Riesgos

- Riesgos conserva la cobertura territorial disponible si falla el cálculo de señales. Los enlaces a fichas esperan el clic antes de solicitar su destino.
- Se comprobó el HTML con un fallo simulado de señales y cobertura disponible. Pasaron 39 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 24 casos Playwright. Se omitieron 18 casos que requieren Neon.

### Disponibilidad parcial del tablero de Estadísticas

- El tablero conserva las relaciones y las señales del piloto aunque fallen el resumen y las distribuciones. El enlace a Riesgos espera la interacción para cargar.
- Se comprobó el HTML con un fallo simulado de la consulta principal y datos de relaciones y señales disponibles. Pasaron 39 pruebas unitarias, ESLint, TypeScript, build de producción con Node 22 y 26 casos Playwright. Se omitieron 18 casos que requieren Neon.

### Línea base de almacenamiento en JSON

- La auditoría de almacenamiento admite `--json` para guardar y comparar el tamaño lógico, las tablas y la cobertura antes y después de una carga. Conserva la salida tabular por defecto y las cifras exactas como texto en JSON.
- La cobertura agrupa por mes antes de formatear la fecha. PostgreSQL aislado confirmó los mismos recuentos en fronteras mensuales. Se verificaron ambos formatos del CLI y el rechazo de opciones inválidas con una respuesta simulada. Pasaron 39 pruebas unitarias, ESLint, TypeScript y el build con Node 22.

### Cobertura observada en la conciliación territorial

- `secop:reconcile` muestra las firmas extremas locales y la diferencia con el recuento de origen. PostgreSQL obtiene el recuento y las fechas en un solo agregado sobre la ventana del departamento.
- Se probó el CLI contra PostgreSQL aislado y una respuesta de SECOP II simulada con una ventana completa, un desfase en modo estricto y una ventana vacía. Pasaron 39 pruebas unitarias, ESLint, TypeScript y el build con Node 22.

### Diagnóstico exportable de conciliación

- La conciliación SECOP II admite `--json` y detalla si falta el checkpoint, si la ventana aún no se agotó o si los recuentos difieren. El modo estricto conserva el informe antes de salir con error.
- Se verificaron la salida JSON y el código de salida con respuestas simuladas para una ventana completa, un desfase y un checkpoint ausente. Pasaron 39 pruebas unitarias, ESLint, TypeScript y el build con Node 22.

### Inspección de una ventana común por departamento

- La inspección territorial admite `--from` y `--until` para comparar recuentos de origen en la misma ventana de firma. Conserva el modo mensual y consulta solo agregados.
- Una prueba con Socrata simulado confirmó enero por defecto, el cambio de año al consultar diciembre, una semana explícita y el rechazo de fechas o combinaciones inválidas sin llamar a la fuente. Pasaron 39 pruebas unitarias, ESLint, TypeScript y el build con Node 22.

### Presupuesto operativo en la auditoría de almacenamiento

- La auditoría muestra el límite, la reserva y si el tamaño medido admite otro lote SECOP II. La auditoría y la ingesta comparten la condición de pausa.
- Se verificó el formato JSON con mediciones simuladas, incluida una superior a la precisión entera segura de JavaScript. Pasaron 40 pruebas unitarias, ESLint, TypeScript y el build con Node 22.

### Cursor confirmado en la conciliación territorial

- El informe muestra la revisión, las filas vinculadas a procesos y el cursor confirmado de firma e ID. Reutiliza la consulta existente y distingue un checkpoint inicial de una ventana sin checkpoint.
- Se probó el CLI con la migración de checkpoints en PostgreSQL aislado y un recuento de origen simulado. Pasaron 40 pruebas unitarias, ESLint, TypeScript y el build de producción con Node 22.

### Precisión de SECOP II en los filtros de importe

- Contratos y CSV aceptan hasta 30 dígitos enteros y 12 decimales, el mismo formato de la ingesta. La comparación de rangos usa enteros de precisión arbitraria y conserva los valores como texto al consultar PostgreSQL.
- PostgreSQL aislado distinguió importes cuyo único cambio estaba en el duodécimo decimal. Pasaron 41 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 26 pruebas Playwright. Se omitieron 18 casos que requieren Neon.

### Búsqueda y descarga por ID exacto de SECOP II

- El buscador admite un filtro separado por ID exacto y la ficha permite descargar un CSV de ese contrato. PostgreSQL usa igualdad sobre la clave primaria y los demás filtros siguen siendo combinables.
- Se probó la ruta CSV contra PostgreSQL aislado con dos IDs que comparten prefijo. Pasaron 42 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 26 casos Playwright. Se omitieron 18 casos que requieren Neon.

### Identificación de contratos y descargas individuales

- Los resultados muestran el ID de SECOP II si difiere de la referencia visible. El CSV por ID exacto incluye dicho ID en el nombre del archivo y las demás descargas conservan el nombre general.
- Se verificaron ambos nombres y el rechazo de un ID inválido en la ruta con datos simulados. Pasaron 42 pruebas unitarias, ESLint, TypeScript, build de producción con Node 22 y 26 casos Playwright. Se omitieron 18 casos que requieren Neon.

### Retorno desde la ficha a los resultados filtrados

- Los enlaces de resultados transmiten filtros, orden y cursor a la ficha. El enlace de retorno reconstruye la búsqueda con parámetros validados y usa el buscador general cuando esos parámetros no son válidos.
- Se verificó el recorrido con datos simulados. Pasaron 42 pruebas unitarias, ESLint, TypeScript, el build con Node 22 y 26 pruebas Playwright. Se omitieron 20 casos que requieren Neon, incluido el nuevo recorrido completo.

### Continuación de evidencia de Risaralda

- Desde `CO1.PCCNTR.8894193`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 18 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8958625`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8958625`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 25 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8874696`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8874696`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 23 modificaciones y 76 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8888931`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8888931`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 22 modificaciones y 58 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8951736`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8951736`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 13 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8952626`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8952626`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 23 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8958603`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8958603`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 17 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8948112`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8948112`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 41 modificaciones y 18 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8950083`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8950083`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 34 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8837143`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8837143`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 21 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8963593`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8963593`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 26 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8780866`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8780866`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 25 modificaciones y cero filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8959127`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Vista previa siguiente de evidencia de Risaralda

- Desde `CO1.PCCNTR.8959127`, la vista previa de solo lectura de SECOP II Risaralda devolvió 25 contratos, 17 modificaciones y 12 filas de ejecución. El cursor siguiente (`nextAfter`) es `CO1.PCCNTR.8967163`; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Cierre de la vista previa de evidencia de Risaralda

- Desde `CO1.PCCNTR.8967163`, la vista previa de solo lectura devolvió los 6 contratos restantes de Risaralda, 2 modificaciones y cero filas de ejecución. `nextAfter` es `null`, por lo que la consulta alcanzó el final del alcance; la salida confirmó `wrote: false`.
- Se ejecutó con `--limit=25` sin `--apply` ni migraciones.

### Revalidación de retención y almacenamiento 10.2

- Con el corte hipotético `2026-02-01`, una consulta de solo lectura confirmó 12.563 contratos candidatos, 6 protegidos por señales y 12.557 elegibles: Antioquia 5.000/4.998, Caldas 1.545/1.544, Quindío 3.062/3.061 y Risaralda 2.956/2.954 (candidatos/elegibles). Sesenta procesos perderían todas sus referencias; los elegibles incluyen 147 modificaciones y 744 filas de ejecución.
- La auditoría midió 20.193.280 bytes lógicos. Los tamaños de relaciones SECOP II con índices incluidos fueron: contratos 9.969.664 bytes, modificaciones 90.112, ejecución 253.952 y procesos 65.536. La medición es una instantánea, no una variación por lote, y no equivale al consumo facturable de Neon.
- El ensayo PGlite previo, documentado en docs/DATABASE.md, midió 3.719.168 bytes de aumento lógico conjunto al cargar las ventanas de Caldas y Quindío; el registro histórico de PostgreSQL muestra el mismo delta. No representa el crecimiento de Risaralda ni el consumo facturable de Neon.
- No se modificaron datos ni se aplicaron migraciones. La tarea 10.2 sigue EN VALIDACIÓN: falta medir el delta específico de Risaralda y contrastar el consumo con el panel de Neon.

### Evaluación inicial de noticias 5.3

- La documentación oficial consultada describe la ventana móvil de tres meses de GDELT DOC 2.0 y presenta la base GDELT como libre y abierta, pero no resuelve los derechos aplicables a cada metadato o artículo de terceros.
- Una consulta de prueba recibió HTTP 429 tras 14,3 s y no devolvió artículos. No hubo reintento, muestra de precisión ni medición de respuesta exitosa; el resultado no permite inferir una cuota estable.
- La evaluación quedó registrada en docs/DATA_SOURCES.md. La tarea 5.3 permanece PENDIENTE hasta confirmar licencia aplicable y revisar una muestra pertinente.

### Evaluación de alternativa de noticias para 5.3

- El 7 de diciembre se revisaron los cinco primeros títulos de una consulta de Google Noticias RSS para SECOP Colombia: cuatro aludían a contratos públicos o contratación estatal y uno era sobre transparencia general. Esto solo mide relevancia temática aparente del título, no la precisión de coincidencia con contratos ni el contenido de los artículos.
- Las condiciones incluidas en el propio feed limitan el uso a lectores personales no comerciales y prohíben cualquier otro uso. Se descarta para redistribución en el portal; no se guardaron artículos ni títulos.
- No se identificó un proveedor apto con licencia y muestra validables. 5.3 continúa PENDIENTE; la evaluación quedó documentada en docs/DATA_SOURCES.md.

### Verificación de Actions 7.2

- La ejecución programada consultada del 6 de diciembre (`47677851173`) terminó en éxito, pero el único paso operativo ejecutado fue **Comprobar configuración**; descarga, Node, instalación y sincronización quedaron omitidos por falta de `DATABASE_URL`. El resultado verde no representa una importación.
- La consulta de ejecuciones `workflow_dispatch` no devolvió resultados. No se inició una ejecución manual porque el workflow usaría `--apply`.
- El workflow está programado y registra la omisión, pero 7.2 permanece EN VALIDACIÓN hasta confirmar presupuesto y observar una ejecución autorizada de sincronización manual y programada. No se leyeron ni cambiaron secretos y no se escribieron datos.
- El 7 de diciembre, `db:check` confirmó PostgreSQL con `SELECT 1`; `db:storage -- --json` midió 20.193.280 bytes lógicos y `admite_lote: true` con el límite de 800.000.000 bytes y reserva de 1.000.000. Estos valores son del tamaño lógico, no de la facturación de Neon.
- `secop:pilot -- --scope=antioquia --limit=25 --batches=1` completó una vista previa real de Socrata: 25 filas, un lote, cero procesos vinculados en la muestra y `wrote: false`. Al no usar `--apply`, el importador no abrió conexión a la base (`databaseBytes: null`) ni modificó checkpoint o datos. La comprobación de base se hizo por separado y solo con lecturas.
- No se disparó Actions ni se ejecutó una importación que escribiera. `DATABASE_URL` local se usó solo en consultas de lectura y no se imprimió. 7.2 sigue EN VALIDACIÓN: la vista previa y las lecturas controladas verifican las conexiones y la fuente, pero no sustituyen una corrida manual/programada autorizada con escritura. README.md ahora aclara que el schedule diario omite la sincronización si falta `DATABASE_URL` en Actions y que un run verde puede reflejar solo el preflight.
- Se añadió una prueba unitaria de la pausa por presupuesto: cuando falla la comprobación inicial, no se lee el checkpoint ni se consulta una página de SECOP; los seis tests de corte y regresión pasaron. Esto verifica el guard local, no una importación manual o programada, así que 7.2 sigue EN VALIDACIÓN.

### Evaluación de Bogotá D.C. para 9.5

- La consulta oficial de SoQL para el 12–18 de enero (fin excluido) devolvió 33.925 filas de origen en «Distrito Capital de Bogotá». El desglose diario fue 1.821, 6.566, 6.568, 6.113, 7.087, 3.614 y 2.156.
- Cuatro días superan el límite inicial de 5.000 filas por ejecución; el total semanal requiere al menos siete ciclos de hasta 5.000. Se añadió un filtro exacto `--department` al inspector read-only para repetir la evaluación territorial.
- Son conteos de filas, no IDs conciliados ni datos importados. Bogotá no se añade a los alcances de ingesta hasta validar IDs únicos y almacenamiento. No se conectó a Neon ni se escribieron datos. Detalle y comando reproducible en docs/DATA_SOURCES.md.
- La ejecución real del inspector con el filtro devolvió solo la etiqueta Bogotá y las mismas 33.925 filas. `node --experimental-strip-types --check` pasó para el script y la prueba unitaria; la comprobación aislada con `fetch` simulado verificó el escape de comillas y el rechazo de un departamento vacío antes de consultar Socrata.
- `npm ping` respondió correctamente. El intento `npm ci --no-audit --no-fund --prefer-offline` terminó con código `-1` tras más de 15 minutos; `package-lock.json` no cambió y `node_modules` continúa incompleto, sin los ejecutables `.bin` ni las declaraciones de Next. Una primera ejecución focalizada de Vitest expiró por el límite de 5 s; el reintento con los ajustes predeterminados pasó con 2/2 pruebas.
- ESLint del proyecto (`eslint .`) pasó. `next typegen` pasó, pero el typecheck completo (`tsc --noEmit`) falla porque la instalación incompleta no incluye las declaraciones de Next (`next`, `next/link`, `next/server` y otras). El typecheck directo de `scripts/inspect-secop-departments.ts` y `tests/unit/inspect-secop-departments.test.ts` pasó.

### Conciliación de IDs de Bogotá para 9.5

- Se agregó `--check-ids` al inspector read-only. Requiere una ventana y un departamento explícitos, consulta solo `id_contrato` y rechaza respuestas que alcancen las 50.000 filas para no informar un recuento posiblemente truncado.
- La consulta de solo lectura del 7 de diciembre para «Distrito Capital de Bogotá», del 12 al 19 de enero de 2026 (fin excluido), devolvió 33.925 filas, 33.925 IDs únicos y cero IDs repetidos o filas duplicadas.
- No se descargaron campos contractuales, no se conectó a Neon y no se escribieron datos. 9.5 continúa EN PROGRESO hasta dimensionar almacenamiento y consumo para una posible carga.
- Pasaron cinco pruebas unitarias del inspector y ESLint focalizado. No se probó una importación ni se desplegó.

### Estimación read-only de almacenamiento de Bogotá para 9.5

- Se reutilizaron los deltas lógicos del ensayo PGlite: Caldas, 1.245.184 bytes/1.545 IDs (805,94 bytes por ID); Quindío, 2.473.984 bytes/3.062 IDs (807,96 bytes por ID). Ambos son mediciones aisladas, no facturación de Neon.
- La proyección lineal reproducible para los 33.925 IDs únicos de Bogotá es `33.925 × (1.245.184 / 1.545)` a `33.925 × (2.473.984 / 3.062)`: 27.341.662–27.410.159 bytes (26,08–26,14 MiB); la tasa ponderada da 27.387.188 bytes. El rango solo refleja las dos tasas observadas, no es un intervalo estadístico; es un estimado, no una medición de Bogotá ni una garantía de crecimiento lineal.
- El tamaño lógico PostgreSQL reportado el 7 de diciembre fue 20.193.280 bytes. La suma aproximada sería 47,5–47,6 MB lógicos (cerca del 6 % del corte operativo de 800.000.000 bytes) si el incremento fuera aditivo; no equivale al almacenamiento facturable de Neon. No se consultó su panel ni hay evidencia de facturación o cómputo para Bogotá.
- No se cargaron datos, no se escribió en Neon y no se desplegó. 9.5 sigue EN PROGRESO hasta contrastar el consumo real y confirmar el dimensionamiento antes de cualquier ingesta.

### Medición local PGlite de Bogotá para 9.5

- `npm run db:storage:bogota` consultó el origen dos veces (conteo y detalle) para «Distrito Capital de Bogotá», del 12 al 19 de enero de 2026 (fin excluido). Ambas respuestas confirmaron 33.925 filas; la validación encontró 33.925 IDs únicos y la tabla local conservó 33.925 contratos.
- En PGlite efímero, después de las cuatro migraciones, `pg_database_size` pasó de 7.939.003 a 37.381.051 bytes: delta exacto 29.442.048 bytes (28,078125 MiB). La relación contractual pasó de 24.576 a 29.466.624 bytes. El heap final fue 24.698.880, los índices 4.734.976 y TOAST 8.192 bytes. Una segunda corrida repitió los conteos y tamaños.
- Se reutilizó el mapeo del importador y el índice actual; `processId` quedó nulo. La medición excluye procesos, modificaciones, ejecución y checkpoint; es tamaño lógico local, no almacenamiento facturable de Neon. No se persistió el dataset, no se usó `--apply`, no se conectó a Neon ni se ejecutó Actions o despliegue. Procedimiento en `scripts/measure-bogota-storage.ts` y resultados en `docs/DATABASE.md`.
- La proyección previa basada en Caldas y Quindío era un estimado y no tenía el mismo alcance de relaciones. El dato medido no cierra 9.5: falta contrastar facturación y valorar las relaciones complementarias antes de crear un alcance de Bogotá.

### Alternativas de noticias, consumo y fallo explícito de Actions

- La evaluación oficial de GDELT confirma redistribución gratuita de sus propios conjuntos con cita; no determina los derechos de artículos de terceros. NewsAPI requiere clave y su plan gratuito es solo desarrollo/pruebas (100 solicitudes/día, 24 h de retraso); Guardian requiere clave y el nivel gratuito es no comercial (500 solicitudes/día, una por segundo). Se mantiene 5.3 pendiente de derechos por campo y muestra; Google Noticias no se adopta por sus condiciones de uso personal.
- Socrata permite consultas públicas sin clave. `SOCRATA_APP_TOKEN` es opcional y puede asignar límites por aplicación en vez de compartir la IP, pero no ofrece una cuota numérica ni garantiza que nunca haya 429.
- La API de consumo v2 de Neon informa almacenamiento solo en planes de uso medido elegibles, no incluye Free y requiere `NEON_API_KEY`. Una clave limitada a proyecto todavía puede modificar recursos; no se recomienda añadirla a Actions. Sin acceso a un plan elegible, la consola de Neon es la vía manual para contrastar facturación. No se consultó la consola ni se creó, leyó o guardó una clave; 9.5 y 10.2 siguen en validación.
- El preflight de `.github/workflows/secop-pilot.yml` ahora falla con un mensaje no sensible si falta o está en blanco `DATABASE_URL`; instalación y sincronización quedan omitidas por el fallo y el job no puede terminar verde por ese motivo. Se añadió prueba focalizada de valores ausentes, en blanco y configurados. No se ejecutó ni se despachó Actions, no se usó `--apply`, no se cargaron datos, no se escribió en Neon y no se desplegó.

### Medición reutilizable de almacenamiento por territorio

- Se generalizó la herramienta PGlite para aceptar departamento, ventana y conteo esperado. Bogotá conserva los valores predeterminados y Risaralda puede medirse con `npm run db:storage:territory -- --department="Risaralda" --from=2026-01-12 --until=2026-01-19 --expected-rows=2956`.
- El cambio rechaza ventanas invertidas, valida conteo y escapa comillas en el filtro de Socrata. El conteo esperado es opcional; si se indica, detiene la medición ante una diferencia con el origen.
- La medición sigue sin persistir datos ni abrir Neon. No reemplaza la comparación con el panel facturable ni autoriza una carga territorial.

### Alternativa de registro público para 5.3

- Los metadatos oficiales del conjunto SECOP II `it5q-hg94` atribuyen su publicación a Colombia Compra Eficiente y declaran CC BY-SA 4.0. El esquema incluye `id_contrato`, código de proveedor, fecha, tipo y estado de sanción, versión y fecha de carga. La licencia exige atribución y compartir adaptaciones bajo términos compatibles; no reemplaza la revisión de privacidad u otros derechos.
- El 7 de diciembre de 2026, consultas agregadas públicas contaron 591 filas; 467 (79 %) tienen `id_contrato` distinto de nulo y del marcador `No definido`. Es cobertura de clave potencial, no de contratos únicos ni de coincidencias con el piloto. No se descargaron filas individuales ni expedientes.
- Socrata documenta token opcional, límites por IP compartida sin token y límites por aplicación con token, pero no una cuota numérica/SLA garantizado. No se usó token.
- La fuente justifica estudiar un registro oficial como alternativa a noticias, no importarlo aún: falta revisar expedientes enlazados, semántica y vigencia de estados/versiones, coincidencia real con contratos y campos legalmente publicables. 5.3 sigue PENDIENTE; multas reportadas no son por sí mismas evidencia de corrupción.

### Muestra de estados y versiones SECOP II para 5.3

- Un agregado read-only del 7 de diciembre de 2026 contó, entre 591 filas, 381 `A la espera de aprobación`, 144 `Publicado por el administrador de la plataforma`, 33 `Rechazado por el administrador de la plataforma` y 33 `Borrador`.
- Diez filas escogidas deliberadamente con versión mayor que 1 mostraron estados pendientes y publicados y versiones de 2 a 10; el agregado mostró versiones de hasta 15. No se emparejaron versiones del mismo evento ni se consultó texto de notificación. La muestra no permite inferir firmeza legal, precisión o historia de cambios; la guía ciudadana de CCE solo documenta búsqueda pública.
- Los metadatos oficiales de `it5q-hg94` y `jbjy-vk9h` describen `id_contrato` como el identificador generado por la plataforma. Una comparación pública acotada (no un `JOIN` entre conjuntos), filtrada por los ocho IDs distintos de la muestra, devolvió `count(*) = 8` y `count_distinct(id_contrato) = 8` en el conjunto de contratos. Confirma la intersección pública de esas ocho claves, no de todo el conjunto de sanciones ni de la base local.
- No se calculó el join con los contratos existentes: no hay `.env` ni `DATABASE_URL` en el entorno y `npm run db:check` falla al resolver `drizzle-orm` ausente. No se leyeron IDs locales, no hubo 429, no se usó `--apply` ni se ingirieron datos. La medición real de coincidencias sigue pendiente.

### Intersección pública ampliada de claves SECOP II

- El 7 de diciembre de 2026 se proyectó únicamente `id_contrato` del conjunto oficial de multas y sanciones: 467 filas tenían una clave distinta de nulo y `No definido`, correspondientes a 414 claves distintas.
- Cinco consultas GET secuenciales y acotadas al conjunto oficial de contratos encontraron 411 claves distintas (411 filas); tres claves no aparecieron en ese conjunto durante la consulta. La intersección pública observada fue 411/414 (99,3 %), no una tasa de precisión, cobertura de sanciones ni join con el piloto local.
- Se consultaron solo identificadores, sin token y sin acceder a Neon, ejecutar `--apply`, copiar expedientes o leer campos personales. El enlace local y la revisión de expedientes/estados siguen pendientes; la tarea 5.3 permanece PENDIENTE.

### Vista complementaria de sanciones en fichas SECOP II

- Se añadió una consulta de solo lectura al conjunto oficial `it5q-hg94` desde la ficha de contrato. La proyección incluye únicamente identificador, fecha, tipo, estado, versión, carga y número de acto; excluye nombres de entidad, proveedor y campos personales.
- La interfaz presenta el registro como reporte público, advierte que no equivale a una sentencia ni confirma firmeza jurídica y enlaza al conjunto oficial.
- Fallos de Socrata producen un estado visible de consulta no disponible y no modifican datos ni requieren credenciales. La tarea 5.3 pasa de PENDIENTE a EN VALIDACIÓN hasta verificar expedientes y coincidencia contra el piloto completo.

### Alcance territorial de Bogotá para validación

- Se añadió el alcance `bogota` con la sede exacta `Distrito Capital de Bogotá` y la ventana del 12 al 19 de enero de 2026, fin excluyente.
- El alcance comparte el modelo de checkpoint territorial y queda disponible para el importador, reconciliación y evidencia sin ejecutar una carga.
- Esta entrega no consultó ni escribió Neon, no ingestó las 33.925 filas observadas previamente y no autoriza publicación. Falta medir consumo real antes de ampliar la carga.

### Caché de evidencia pública de sanciones

- La consulta read-only de sanciones por ficha usa una clave de caché pública fija y un TTL inicial de 300 segundos.
- La caché reutiliza el helper existente de agregados públicos y conserva el fallo visible ante Socrata sin almacenar nombres personales ni resultados oficiales en Neon.
- Esta entrega no cambia reglas jurídicas, monta una consulta adicional al importador ni habilita escrituras.

### Límite de espera ante 429 de Socrata

- El cliente conservó tres intentos ante respuestas 429 y fallas reinténtables, pero detenía la corrida si `Retry-After` superaba 5 segundos.
- Se cambió la política para normalizar fechas o segundos, descartar valores no finitos y acotar la espera máxima a 5 segundos antes de continuar con la siguiente tentativa.
- La prueba cubre una respuesta 429 con `Retry-After: 6` seguida de éxito; no activa acciones, datos ni servicios externos.

### Fiabilidad de la prueba de retención de evidencia

- La prueba de retención de evidencia tenía un límite de 5 segundos para una importación dinámica y asumía exactamente dos llamadas al adaptador proxy.
- Se elevó el límite del caso de bloqueo a 30 segundos y se añadió un resultado proxy estable con validación de al menos dos consultas efectivas.
- La prueba aislada pasó 3/3 sin activar Neon, `--apply`, Actions ni despliegue.

### Revalidación read-only de Bogotá al reanudar

- El 10 de diciembre de 2026 se volvió a consultar solo el agregado oficial de Socrata para «Distrito Capital de Bogotá», del 12 al 19 de enero de 2026 (fin excluido).
- La consulta devolvió 33.925 filas y 33.925 identificadores distintos. Coincide con la medición anterior y no mostró deriva del conteo.
- La reanudación no creó `.env` en el repositorio, no usó `--apply`, no conectó ni escribió en Neon, no despachó Actions y no hizo despliegue.
- La instalación completa de dependencias volvió a exceder el límite de espera de la sesión y se detuvo; no se ejecutaron Vitest ni otras pruebas que requieran `node_modules`. Las comprobaciones de sintaxis independientes de dependencias pasaron para el inspector y el ámbito territorial.

### Evaluación regional de Valle del Cauca y Atlántico

- Sobre main con el PR #177 fusionado, `valle` y `atlantico` usan la semana de firma del 12 al 18 de enero de 2026, la misma del Eje Cafetero. Son candidatos para incorporar el Pacífico y el Caribe.
- El modo escritura rechaza esos dos alcances y Bogotá, en línea con el alcance de evaluación previsto para el distrito. Las pruebas con Socrata simulado comprobaron las etiquetas y las fronteras enviadas. La conexión real a Datos.gov.co fue bloqueada por el proxy del entorno, así que quedan pendientes la confirmación de las etiquetas, los recuentos de origen y el ensayo de almacenamiento. No se cargaron contratos.
- `npm ci` restauró las dependencias. Pasaron 69 pruebas unitarias, ESLint, TypeScript y el build de producción con Node 22. El CLI de evidencia rechazó `--apply` para Valle del Cauca antes de consultar la base.

### Inspección de los alcances registrados

- `npm run secop:inspect -- --scope=valle` consulta el recuento de origen con la etiqueta y ventana registradas. `--check-ids` verifica duplicados con la misma selección. El CLI rechaza combinar un alcance con fechas o departamentos manuales.
- Pasaron 71 pruebas unitarias, ESLint, TypeScript y el build con Node 22. Se verificó la consulta con Socrata simulado. El proxy devolvió 403 para Datos.gov.co y quedan pendientes las mediciones de los candidatos con datos de origen.

### Medición aislada por alcance registrado

- La medición de almacenamiento admite `--scope` para reutilizar el departamento y la ventana del piloto y del inspector. Conserva las opciones manuales y el alcance predeterminado de Bogotá.
- PGlite midió un contrato sintético y el comando rechazó respuestas simuladas vacías o fuera del alcance sin emitir métricas. Pasaron 73 pruebas unitarias, ESLint, TypeScript y build con Node 22. La medición real de Valle del Cauca y Atlántico sigue pendiente por el bloqueo de Datos.gov.co.

### Volumen diario para dimensionar ventanas regionales

- `secop:inspect --by-day` devuelve recuentos de origen por fecha de firma para un departamento con una consulta de agregados. Se probó la selección y el rechazo de días fuera del intervalo con Socrata simulado.
- Pasaron 75 pruebas unitarias, ESLint, TypeScript y build con Node 22. El proxy devolvió 403 para Datos.gov.co; la ejecución con datos reales queda pendiente.

### Tope del piloto en el desglose diario

- El inspector marca los días que superan el tope de 5.000 filas de origen. Usa el mismo límite que la ingesta y conserva la verificación de IDs como paso separado.
- Se probaron los casos de 5.000 y 5.001 filas con Socrata simulado. Pasaron 75 pruebas unitarias, ESLint, TypeScript y build con Node 22. Los recuentos regionales reales siguen pendientes por el bloqueo de Datos.gov.co.

### Propuesta de ventanas regionales de SECOP II

- El modo de solo lectura `--plan-windows` agrupa el recuento diario en intervalos de hasta 5.000 filas y aísla cada día que supera el tope. Reutiliza una única consulta agregada y se probó el límite exacto, los huecos entre fechas y el aislamiento de un día excedido.
- Pasaron 76 pruebas unitarias, ESLint, TypeScript y el build de producción con Node 22. El proxy volvió a bloquear Datos.gov.co con HTTP 403, por lo que la prueba del plan usa una respuesta simulada.

### Medición aislada de ventanas propuestas

- `db:storage:territory` acepta las dos fechas explícitas junto con `--scope` si están dentro de la ventana registrada. Conserva la etiqueta de origen y puede verificar el recuento esperado antes de descargar. La descarga queda limitada al recuento comprobado más una fila para detectar crecimiento.
- Pasaron 77 pruebas unitarias, ESLint, TypeScript y el build de producción con Node 22. Un ensayo del CLI con Socrata simulado cargó y concilió un contrato sintético en PGlite. El proxy devolvió HTTP 403 contra Datos.gov.co y la medición real sigue pendiente.

### Verificación de IDs en ventanas acotadas

- `secop:inspect --check-ids` admite `--scope` con ambas fechas explícitas. El inspector y la medición en PGlite comparten la validación de las fechas y conservan la etiqueta registrada. Las pruebas simularon la consulta de Bogotá y verificaron que un tramo fuera del alcance se rechaza antes de consultar.
- Pasaron 79 pruebas unitarias, ESLint, TypeScript y el build de producción con Node 22. El proxy devolvió HTTP 403 para Datos.gov.co y la verificación con datos reales sigue pendiente.

### Evaluación de Cundinamarca y Santander

- Se registraron `cundinamarca` y `santander` como alcances de solo lectura para las firmas del 12 al 18 de enero de 2026. Cundinamarca se consulta por separado de Bogotá. Ambos reutilizan el inspector, la verificación de IDs y la medición aislada de almacenamiento.
- Pasaron 83 pruebas unitarias, ESLint, TypeScript y el build de producción con Node 22. El CLI de importación rechazó `--apply` para ambos alcances. El proxy devolvió HTTP 403 para Datos.gov.co, por lo que las etiquetas y los volúmenes de origen aún requieren verificación en vivo.

### Comparación semanal de candidatos regionales

- `secop:inspect --candidates` compara en una sola consulta los cinco alcances de solo lectura registrados. Usa la semana común, muestra etiquetas sin coincidencias y rechaza respuestas con departamentos ajenos o repetidos.
- Se verificó el filtro y la salida con Socrata simulado. El proxy devolvió HTTP 403 al conectar con Datos.gov.co y los recuentos reales siguen pendientes.

### Trazabilidad de la comparación regional

- **Punto de partida.** PR #187 fusionado en `main` (`e694146`). El inspector ya comparaba cinco candidatos en una consulta semanal.
- **Cambio.** `secop:inspect --candidates --json` emite un documento con el dataset oficial, la hora UTC de consulta, la ventana de firma y los recuentos por candidato. El valor `null` identifica una etiqueta ausente en la respuesta. La prueba simulada comprueba los metadatos y los recuentos.
- **Siguiente paso (9.5).** Obtener y conservar la comparación real de Datos.gov.co. Verificar las etiquetas sin coincidencias con el agregado nacional. Para el primer candidato con recuento confirmado, planificar la ventana, comprobar IDs duplicados y medir el lote en PGlite. Registrar esos resultados antes de evaluar una carga en Neon.
- **Verificación.** Pasaron 86 pruebas unitarias, ESLint, TypeScript y el build de producción con Node 22. El túnel del proxy devolvió HTTP 403 para Datos.gov.co, por lo que todavía no hay un informe real de esta ejecución.

### Informe regional de solo lectura en GitHub Actions

- **Punto de partida.** PR #188 fusionado en `main` (`fd09f8e`). El proxy del entorno volvió a devolver HTTP 403 al abrir el túnel a Datos.gov.co.
- **Cambio.** Se añadió el flujo manual «Informe regional SECOP II». Ejecuta el inspector con Node 22 y dependencias de producción, y guarda el JSON en el resumen de la corrida, asociado a su commit. Usa permisos de lectura y no recibe credenciales ni abre Neon.
- **Siguiente paso (9.5).** Tras el merge, ejecutar el flujo sobre `main` y registrar el enlace de la corrida y los recuentos. Confirmar las etiquetas ausentes con el agregado nacional. Para el primer candidato verificado, comprobar IDs y medir un lote en PGlite antes de evaluar su carga.
- **Verificación del flujo.** Se comprobó la configuración YAML y se ejecutó el paso Bash con una respuesta simulada. El caso exitoso genera el resumen JSON y el fallo de la consulta termina con código distinto de cero sin publicar un resumen vacío.

### Archivo descargable y primera corrida del informe regional

- **Punto de partida.** PR #189 fusionado en `main` (`548d137`). La [primera corrida manual](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/48920913139) terminó con éxito. Se verificó el estado y el paso de consulta, pero los recuentos del resumen no fueron accesibles desde este entorno.
- **Cambio.** El flujo conserva el mismo JSON en el resumen y en un artefacto descargable durante 14 días, asociado al commit y la corrida. Si falla la consulta, el paso se detiene antes de publicar el informe.
- **Siguiente paso (9.5).** Repetir la corrida en `main` después del merge, recuperar el artefacto y registrar los recuentos y el enlace. Verificar IDs y medir en PGlite el primer lote confirmado antes de evaluar su carga.
- **Verificación.** La prueba local del paso Bash confirmó que el archivo y el resumen contienen el mismo JSON y que un fallo del inspector interrumpe el paso. Se comprobó el SHA de `upload-artifact` contra la etiqueta oficial v4.6.2.

### Lectura del informe regional mediante la API

- **Punto de partida.** PR #190 fusionado en `main` (`5c7e008`). La [corrida 48929702313](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/48929702313) terminó correctamente y la API confirmó el artefacto 16596947441. El servidor de descarga devolvió HTTP 403 desde este entorno. Los recuentos no se pudieron recuperar.
- **Cambio.** El flujo emite el mismo JSON en una anotación, consultable desde la API de comprobaciones. También se actualizó `upload-artifact` a la versión 6.0.0 fijada por SHA para resolver el aviso de Node 20 de esa corrida.
- **Siguiente paso (9.5).** Tras el merge, ejecutar el informe en `main`, recuperar la anotación y registrar recuentos y enlace. Verificar IDs del primer lote confirmado y medirlo en PGlite antes de evaluar su carga.
- **Verificación.** El paso Bash local emitió JSON válido en una sola anotación y se detuvo sin anotación ante un fallo del inspector. La entrega del mensaje al API queda pendiente de la primera corrida del nuevo flujo.

### Recuentos regionales verificados y medición aislada

- **Punto de partida.** PR #191 fusionado en `main` (`ecff83f`). Se recuperó por la API de comprobaciones el JSON de la [corrida 48931286785](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/48931286785), dataset `jbjy-vk9h`, consulta `2026-12-12T04:32:49.392Z`. Ventana de firma del 12 al 19 de enero de 2026, fin excluido.
- **Evidencia.** Bogotá 33.925 filas, Valle del Cauca 13.958, Atlántico 4.437, Cundinamarca 5.746 y Santander 4.631. Las cinco etiquetas coincidieron. Son filas de origen y la unicidad se verifica en el ensayo de almacenamiento.
- **Cambio.** El flujo manual admite medir Atlántico o Santander en PGlite. Comprueba que el recuento sea positivo y no supere el tope compartido del piloto. La medición existente vuelve a contrastar el recuento, rechaza IDs duplicados y publica las métricas en una anotación. Solo se instalan dependencias de desarrollo cuando se solicita medir.
- **Siguiente paso (9.5).** Tras el merge, ejecutar la medición para Atlántico, el candidato con menor volumen observado. Registrar la corrida, los IDs únicos y el delta de almacenamiento. Evaluar después el costo y la cobertura antes de habilitar la carga en Neon.
- **Verificación local.** El paso de medición simulado aceptó 4.437 filas y rechazó un recuento ausente o superior a 5.000.

### Medición real de Atlántico y Santander

- **Punto de partida.** PR #192 fusionado en `main` (`75ecf87`). Se ejecutaron dos corridas manuales de solo lectura sobre ese commit y se recuperaron las anotaciones de medición. Se registraron las corridas y sus deltas exactos en [la auditoría de almacenamiento](docs/DATABASE.md#medición-aislada-de-atlántico-y-santander).
- **Resultado.** Atlántico concilió 4.437 contratos y añadió 3.678.208 bytes en PGlite. Santander concilió 4.631 contratos y añadió 4.071.424 bytes. Ambos lotes caben en el tope de 5.000 y las corridas no escribieron en Neon.
- **Siguiente paso (9.5).** Priorizar Atlántico para ensayar el importador completo en una base aislada. Medir el costo adicional de los procesos, la evidencia y los checkpoints, y contrastar con el margen real de Neon antes de habilitar una carga pública.

### Caché acotada para la primera página de contratos

- **Punto de partida.** PR #193 fusionado en `main` (`4227025`). El buscador consultaba Neon en cada visita sin filtros, aunque la cobertura territorial ya se reutilizaba durante cinco minutos.
- **Cambio.** Se reutiliza la caché pública de cinco minutos para la primera página sin filtros, con dos entradas posibles, una por orden. Las páginas con cursor, las búsquedas filtradas y el CSV conservan sus consultas directas. El buscador puede mostrar una primera página anterior a la descarga CSV mientras la caché se revalida.
- **Verificación.** La prueba de repositorio simula la caché y comprueba una consulta por orden para dos visitas repetidas. También comprueba que los filtros, cursores y CSV consultan directamente. El impacto en Neon y Vercel aún no se midió en producción.
- **Siguiente paso.** Comparar las lecturas de Neon y la latencia de la primera página antes y después del despliegue. En paralelo, el pendiente de la fase 9.5 sigue siendo ensayar el importador completo de Atlántico en una base aislada y medir los procesos, la evidencia y los checkpoints.

### Medición aislada de procesos vinculados

- **Punto de partida.** PR #194 fusionado en `main` (`c3b9238`). La medición de Atlántico cubría contratos e índices.
- **Cambio.** La medición en PGlite admite `--with-processes` y el flujo manual admite `procesos=true` junto con un alcance de medición. Reutiliza la selección y el mapeo del importador, consulta por lotes de hasta 100 contratos y aplica el tope de 5.000. Informa contratos vinculados, IDs únicos de proceso y el delta de la tabla de procesos e índices.
- **Siguiente paso (9.5).** Tras el merge, medir Atlántico con `medir=atlantico` y `procesos=true` en GitHub Actions. Registrar el delta real y luego medir evidencia y checkpoints en una base aislada antes de contrastar con el presupuesto de Neon.
- **Verificación.** El CLI cargó un contrato y su proceso simulado en PGlite y reportó un delta de procesos positivo. Se verificó también el YAML del flujo.

### Medición real de procesos de Atlántico

- **Punto de partida.** PR #195 fusionado en `main` (`6150548`). Se ejecutó la medición con `medir=atlantico` y `procesos=true`, y se recuperó el resultado mediante la API de comprobaciones. [Corrida 48934964086](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/48934964086)
- **Resultado.** Se conciliaron 4.437 contratos, con 4 procesos únicos vinculados. Los procesos y sus índices añadieron 16.384 bytes en PGlite. El delta total fue de 3.694.592 bytes. La corrida no escribió en Neon. [Detalle de la medición](docs/DATABASE.md#procesos-vinculados-de-atlántico)
- **Siguiente paso (9.5).** Medir las modificaciones y las filas de ejecución sobre una muestra acotada de Atlántico, y reproducir los avances del checkpoint en la base aislada. Registrar los deltas por tabla antes de contrastar el lote completo con el margen de Neon.

### Medición aislada de evidencia contractual

- **Punto de partida.** PR #196 fusionado en `main` (`09c9e98`). Atlántico tenía mediciones reales de contratos y procesos vinculados.
- **Cambio.** La medición en PGlite admite `--with-evidence`. Reutiliza las consultas y validaciones del importador para los primeros 100 contratos por firma e ID. Guarda lotes de hasta 100 filas localmente y reporta recuentos y bytes adicionales de modificaciones y ejecución por separado. GitHub Actions expone la opción `evidencia=true`.
- **Siguiente paso (9.5).** Tras el merge, medir Atlántico con `procesos=true` y `evidencia=true`, registrar la corrida y sus deltas, y reproducir los avances del checkpoint en PGlite. La muestra inicial sirve para caracterizar el consumo de evidencia y no equivale a una medición de toda la semana.
- **Verificación.** El CLI cargó una modificación y una fila de ejecución simuladas en PGlite y reportó un delta positivo para ambas tablas. Se verificó la definición YAML de la opción manual.

### Evidencia real y ensayo del checkpoint de Atlántico

- **Punto de partida.** PR #197 fusionado en `main` (`2fce5cb`). Se ejecutó el informe con procesos y evidencia y se recuperó la anotación. [Corrida 48983817878](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/48983817878)
- **Resultado.** Se conciliaron 4.437 contratos únicos y 4 procesos. Los primeros 100 contratos produjeron 33 modificaciones y cero filas de ejecución. El delta total medido fue de 3.727.360 bytes. El ensayo separado del checkpoint completó 46 avances, rechazó una revisión obsoleta y añadió 16.384 bytes. [Detalle](docs/DATABASE.md#evidencia-y-checkpoint-de-atlántico)
- **Siguiente paso (9.5).** Contrastar el espacio y cómputo disponibles en Neon con el costo del lote y su reserva operativa. Mantener acotada la evidencia inicial y medir otras tandas antes de presupuestar la cobertura de toda la semana.
- **Verificación.** Pasaron 87 pruebas, ESLint, TypeScript y el build con Node 22. La auditoría de solo lectura de Neon no devolvió métricas desde Cloud. El margen real sigue pendiente.

### Auditoría ligera del margen de Neon

- **Punto de partida.** PR #198 fusionado en `main` (`9c3fa6a`). El ensayo de Atlántico ya medía contratos, procesos, evidencia inicial y el checkpoint por separado.
- **Cambio.** `db:storage --budget-only` consulta solo el tamaño lógico de PostgreSQL y devuelve el margen operativo y la reserva por lote en JSON. Evita consultar los tamaños por tabla y agrupar todos los contratos.
- **Verificación.** Con el transporte de Neon simulado se comprobó una sola llamada y el rechazo del lote cuando el margen iguala la reserva. La conexión real desde Cloud devolvió `EAI_AGAIN` (resolución DNS). No se obtuvo una cifra real ni se aplicaron escrituras.
- **Siguiente paso (9.5).** Ejecutar la comprobación desde un entorno con conectividad a Neon y verificar las cuotas de almacenamiento y cómputo. Usar la referencia medida de Atlántico antes de decidir la carga. [Cálculo y límites](docs/DATABASE.md#comprobación-rápida-del-margen-operativo)

### Comprobación del margen de Atlántico desde Actions

- **Punto de partida.** PR #199 fusionado en `main` (`f118231`). La auditoría ligera existe y la conexión desde Cloud sigue sin una medición de Neon confirmada.
- **Cambio.** El workflow del piloto incorpora `modo=auditar-atlantico` para ejecutar una consulta de solo lectura con el secreto `DATABASE_URL` que ya utiliza. Publica si el margen lógico supera la referencia de 3.743.744 bytes más la reserva vigente, sin mostrar el tamaño exacto ni ejecutar la sincronización.
- **Siguiente paso (9.5).** Tras el merge, ejecutar el modo de auditoría sobre `main` y registrar la corrida y el resultado. Contrastar por separado la cuota de cómputo y almacenamiento facturable en Neon antes de decidir la carga.
- **Verificación.** El paso Bash simulado clasificó el umbral exacto como insuficiente y un byte adicional como suficiente. No publicó los valores exactos y detuvo la auditoría cuando falló la consulta.

### Margen lógico de Atlántico verificado en Neon

- **Punto de partida.** PR #200 fusionado en `main` (`360e613`). Se ejecutó el modo `auditar-atlantico` con el secreto existente y se recuperó la anotación mediante la API de comprobaciones. [Corrida 48989552055](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/48989552055)
- **Resultado.** La auditoría devolvió «suficiente» para la referencia medida de 3.743.744 bytes más la reserva de 1.000.000 bytes. El paso de sincronización se omitió y el tamaño exacto no se publicó.
- **Siguiente paso (9.5).** Verificar en Neon el almacenamiento facturable y las horas de cómputo disponibles para el periodo vigente. Registrar fecha, uso y margen. Con esa evidencia, decidir si se habilita un primer lote acotado de Atlántico y medir su consumo antes de ampliar.

### Registro reproducible de las cuotas facturables de Neon

- **Punto de partida.** PR #201 fusionado en `main` (`74f7e30`). La auditoría lógica de Atlántico fue suficiente. El uso facturable del periodo sigue sin confirmarse.
- **Cambio.** `scripts/check-neon-quota.mjs` compara el uso de almacenamiento y cómputo que muestra Neon con los límites y reservas del mismo periodo. Usa aritmética decimal exacta, devuelve JSON y funciona sin red ni secretos.
- **Verificación.** Se probaron con valores simulados el margen exacto, un margen insuficiente, una reserva nula y un periodo invertido. Esta comprobación aún no tiene cifras de la consola del proyecto.
- **Siguiente paso (9.5).** Registrar en privado el uso, los límites del periodo vigente y una reserva de cómputo justificada para el lote. Ejecutar el comprobador y anotar el resultado antes de decidir la carga de Atlántico; la auditoría lógica anterior cubre un criterio distinto.

### Agregación acotada de evidencia en Riesgos

- **Punto de partida.** PR #202 fusionado en `main` (`920929a`). Siguen pendientes las cifras del panel Usage de Neon para decidir la carga de Atlántico.
- **Cambio.** La consulta de modificaciones generales repetidas cuenta todos los contratos que alcanzan el umbral y ordena los primeros 20 antes de construir sus listas JSON de IDs. Reutiliza el índice por contrato, sin agregar migraciones.
- **Verificación.** La consulta real en PGlite conservó el total de 21 señales, el orden por frecuencia y por ID, y devolvió únicamente las 20 listas correspondientes. El ensayo también verificó que la evidencia excluye otros tipos de modificación.
- **Siguiente paso.** Comparar los tiempos de la consulta en Neon con un plan de ejecución cuando haya acceso. Para la fase 9.5, registrar el uso facturable y la reserva del primer lote antes de decidir la carga de Atlántico.

### Denominadores acotados en las relaciones del tablero

- **Punto de partida.** PR #203 fusionado en `main` (`5d27b37`). La consulta de relaciones calculaba totales para todas las entidades, aunque el tablero muestra hasta diez pares destacados.
- **Cambio.** Los denominadores se agrupan solo para las entidades distintas de esos pares. Se conservan los contratos sin proveedor dentro de cada denominador y se mantiene el cálculo de alcance de proveedores entre todas las entidades. No se añadieron índices ni migraciones.
- **Verificación.** La prueba de integración en PGlite cubre una entidad con dos pares destacados, un contrato sin proveedor y un proveedor presente en otras entidades. El impacto en tiempo y lecturas de Neon sigue pendiente de medición.
- **Siguiente paso.** Comparar el plan y las lecturas de la consulta en un entorno con acceso a Neon. Para Atlántico, sigue pendiente registrar las cuotas facturables y las reservas del periodo antes de decidir una primera carga.

### Resumen y serie diaria en una consulta

- **Punto de partida.** PR #204 fusionado en `main` (`388afc8`). Estadísticas consultaba el total general y la serie diaria de contratos por separado.
- **Cambio.** PostgreSQL genera ambos con `GROUPING SETS` sobre la misma lectura de contratos. El lote de estadísticas pasa de siete sentencias a seis. La suma monetaria sigue en PostgreSQL y se devuelve como texto decimal. No se añadieron índices ni migraciones.
- **Verificación.** El ensayo en PGlite cubre una base vacía, un valor ausente, una suma decimal y la transición de enero a febrero.
- **Siguiente paso.** Medir tiempo y lecturas del plan de estadísticas en Neon. Para Atlántico, sigue pendiente confirmar las cuotas facturables del periodo antes de decidir una primera carga.

### Comparación de estrategias para la cobertura territorial

- **Punto de partida.** PR #205 fusionado en `main` (`12ba537`). La consulta de cobertura agrupa por departamento y día, y luego agrega por departamento.
- **Ensayo.** Comparé esa estrategia con una agregación directa por departamento usando `COUNT(DISTINCT signed_at::date)`. En PGlite, sobre 50.000 filas sintéticas, 12 departamentos y hasta 365 fechas, ejecuté cinco mediciones por variante alternando el orden. La mediana fue 49,761 ms para la consulta por día y 143,764 ms para la directa. El ensayo no usó datos ni índices de producción.
- **Decisión.** Se conserva la consulta existente. Se añadió una prueba PGlite que verifica una base vacía, días repetidos, un día sin firmas y los extremos de fecha por departamento.
- **Siguiente paso.** Comparar planes y lecturas sobre Neon antes de modificar la agrupación. Para la carga de Atlántico sigue pendiente verificar el uso facturable de almacenamiento y cómputo del periodo.

### Medición de cobertura sobre Neon

- **Punto de partida.** PR #206 fusionado en `main` (`44bd741`). El ensayo sintético favoreció la agrupación por día. Faltaba medir ambas consultas con los datos e índices de Neon.
- **Cambio.** El modo manual `medir-cobertura` de GitHub Actions ejecuta cada consulta dos veces en orden alternado dentro de una transacción de solo lectura. Aplica cinco segundos de límite por sentencia y publica solo tiempo de ejecución y bloques de caché, lectura y escritura temporal.
- **Siguiente paso.** Después del merge, ejecutar este modo en `main`, registrar el enlace y evaluar los resultados teniendo en cuenta el calentamiento de caché. La cuota facturable de Neon sigue pendiente para decidir la carga de Atlántico.
- **Verificación.** Se ejecutaron los cuatro planes en PGlite con un transporte Neon simulado y se comprobó que el cliente envía una sola transacción y devuelve las cuatro muestras.

### Comparación real de cobertura en Neon

- **Punto de partida.** PR #207 fusionado en `main` (`30accdd`). Se ejecutó `modo=medir-cobertura` y se recuperaron las métricas de la anotación. [Corrida 49054378582](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/49054378582)
- **Resultado.** Con cero bloques leídos fuera de la caché compartida, la consulta por día tardó 4,083 ms y la directa 4,703–6,005 ms. Solo la primera ejecución leyó bloques fuera de caché. No se escribieron bloques temporales y el paso de sincronización se omitió.
- **Decisión.** Conservar la agrupación por día. [Muestras y condiciones](docs/DATABASE.md#comparación-de-planes-de-cobertura-territorial)
- **Siguiente paso.** Usar el mismo enfoque para comparar el resumen de Estadísticas antes y después del PR #205. Repetir la comparación de cobertura si crece materialmente el conjunto. La verificación facturable de Neon sigue pendiente para Atlántico.

### Medición del resumen de Estadísticas en Neon

- **Punto de partida.** PR #208 fusionado en `main` (`1d2a180`). Quedó registrada la comparación real de cobertura. Faltaba medir el cambio del PR #205 en Estadísticas.
- **Cambio.** El modo manual `medir-estadisticas` reutiliza la infraestructura de medición de Neon. Compara el resumen y la serie diaria separados con la consulta combinada, en orden A, B, B, A. Publica tiempo y bloques por sentencia. La transacción es de solo lectura y cada sentencia tiene un límite de cinco segundos.
- **Siguiente paso.** Ejecutar el modo en `main` tras el merge, registrar la corrida y comparar las muestras de caché caliente. Para Atlántico sigue pendiente confirmar las cuotas facturables del periodo.
- **Verificación.** El ensayo en PGlite con transporte simulado ejecutó las seis sentencias medidas y confirmó dos muestras por variante en una sola transacción.

### Medición real del resumen de Estadísticas en Neon

- **Punto de partida.** PR #209 fusionado en `main` (`86b6350`). Se ejecutó `modo=medir-estadisticas` y se recuperaron las cuatro muestras de la anotación. [Corrida 49057129380](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/49057129380)
- **Resultado y decisión.** Con la caché caliente, la consulta combinada del PR #205 tardó 4,995–5,918 ms frente a 6,995 ms de las dos sentencias separadas. Pasó de 1.246 a 1.018 accesos a bloques en caché. Se conserva la consulta combinada. [Tabla y límites de la comparación](docs/DATABASE.md#comparación-del-resumen-de-estadísticas)
- **Siguiente paso.** Aplicar la medición de solo lectura a la consulta de señales repetidas del PR #203 para comprobar si la agregación acotada reduce tiempo y accesos a bloques. Para Atlántico sigue pendiente confirmar las cuotas facturables antes de decidir la primera carga.

### Comparación de señales repetidas en Neon

- **Punto de partida.** PR #210 fusionado en `main` (`06479b2`). La consulta combinada de Estadísticas ya tiene una medición real.
- **Cambio.** El modo manual `medir-riesgos` compara la consulta anterior al PR #203 con la que construye listas JSON de evidencia solo para los 20 contratos destacados. Ejecuta dos muestras por variante en orden A, B, B, A, en solo lectura y con cinco segundos de límite por sentencia. Publica tiempos y bloques, sin el contenido contractual.
- **Siguiente paso.** Tras el merge, ejecutar el modo en `main`, registrar las muestras y distinguir las lecturas en frío de las comparables con caché caliente. Para Atlántico sigue pendiente confirmar el margen facturable del periodo.
- **Verificación.** El ensayo en PGlite devolvió las cuatro mediciones y confirmó que ambas variantes producen las mismas 20 filas al probar 21 contratos con señales.

### Estado de la medición real de señales repetidas

- **Revisado.** `secop-pilot.yml` ejecuta `medir-riesgos` con `scripts/measure-coverage-query.ts --risks`. El script abre `set transaction read only` y fija cinco segundos por sentencia. El paso de sincronización solo corre con `schedule` o `modo=sincronizar`, así que `medir-riesgos` no lo invoca. `gh` está autenticado.
- **Bloqueo.** El lanzamiento (`gh workflow run secop-pilot.yml --ref main -f modo=medir-riesgos`) fue denegado por el entorno de permisos en esta sesión. No se reintentó. No hay muestras ni decisión sobre optimización, y no se cambió código.
- **Segundo intento (autorizado por el usuario).** GitHub respondió `HTTP 403: Must have admin rights to Repository` a la creación del evento `workflow_dispatch`: la cuenta `andpena_cib` (token `GH_TOKEN`) no puede lanzarlo. Las corridas recientes son solo programadas y de sincronización; no se lanzó ninguna medición.
- **Estado.** La medición sigue pendiente; la consulta del PR #203 se mantiene sin evidencia real.
- **Revisión local (sin cambios de código).** `src/repositories/risk.ts` ya usa la variante acotada medida (`top_repeated` con límite 20 y agregación JSON por contrato), con el mismo orden que la consulta de `scripts/measure-coverage-query.ts`. No encontré un defecto respaldado por el código, así que no se modificó nada. `tests/unit/risk-repository.test.ts` y `tests/unit/risk-rules.test.ts` ya cubren el área; el script de medición no tiene prueba propia (el ensayo en PGlite fue ad hoc).
- **Validación efectuada.** Tras instalar con `NODE_OPTIONS=--use-system-ca npm ci` (almacén de certificados del sistema; TLS no se desactivó), la prueba nueva pasó (1/1) y la suite completa pasó (26 archivos, 92 pruebas), junto con `npm run lint` y `npm run typecheck` sin errores. La prueba ya está validada. Relanzar `medir-riesgos` volvió a ser denegado por el entorno y no se reintentó.
- **Límite de validación (histórico).** `npm ci` falló con `SELF_SIGNED_CERT_IN_CHAIN` al descargar de registry.npmjs.org. No hay cambios productivos (el script y `src/` no se modificaron); la única novedad es la prueba nueva.
- **Prueba permanente.** Se añadió `tests/unit/measure-coverage-query.test.ts`. Importa el script con `--risks`, el transporte simulado y PGlite con 21 contratos; comprueba `set transaction read only`, el límite de 5 s, el orden A, B, B, A de las cuatro sentencias `explain`, que la salida solo trae `anterior`/`acotada` con cuatro métricas numéricas por muestra y que no filtra IDs de contratos. También ejecuta las dos consultas capturadas (sin el prefijo `explain`) y comprueba las mismas 20 filas en el mismo orden, con total 21. No hace falta exportar las consultas; solo quedó denegada una edición mínima del script, que no se reintentó. Validada: pasa en local.
- **Pendiente para otra sesión.** Una sesión con permisos de administrador del repositorio (para `workflow_dispatch`) debe ejecutar `medir-riesgos` y registrar los resultados (la línea base local ya pasa).
- **Siguiente paso exacto.** Lanzar ese comando (o usar Actions > Sincronización del piloto SECOP II > Run workflow > `medir-riesgos` en `main`), abrir la anotación «Medición de señales repetidas», registrar la corrida y las cuatro muestras en `docs/DATABASE.md`, separando la lectura en frío (primera muestra con `bloquesLeidos` > 0) de las comparables en caché caliente. Solo si `acotada` no mejora a `anterior` en tiempo y bloques, evaluar un cambio de código con pruebas.

### Cierre local de la prueba de medición

- **Estado.** La prueba 	ests/unit/measure-coverage-query.test.ts y esta documentación ya están en main (commit 6ae8620, árbol limpio al iniciar esta revisión).
- **Validación real (Node v24.18.0; `.nvmrc` pide 22.23.5).** `npm run test`: 26 archivos, 92 pruebas pasan. `npm run lint`, `npm run typecheck` y `npm run build` terminan sin errores. El usuario trabaja con Node 24 y aceptó esa validación local; el proyecto declara `22.x` (`engines`) y CI usa `.nvmrc`, por lo que Node 22 se verifica en CI.
- **Pendiente.** Una sesión con permisos de administrador debe lanzar `medir-riesgos` en `main` (Actions > Sincronización del piloto SECOP II > Run workflow), registrar la corrida y las cuatro muestras en `docs/DATABASE.md` separando caché fría de caliente, y tocar código solo si la variante acotada no mejora a la anterior.

### Medición real de señales repetidas en Neon

- **Punto de partida.** `main` en `0c6d0df`. La sesión anterior no pudo lanzar `medir-riesgos` (HTTP 403); el usuario lo ejecutó. [Corrida 49830269153](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/49830269153), `workflow_dispatch`, éxito, sincronización omitida.
- **Resultado y decisión.** Con caché caliente, la consulta acotada tardó 0,231–0,239 ms frente a 0,311 ms de la anterior y usó 39 accesos a bloques frente a 273. La primera muestra de la anterior fue la lectura en frío (23 bloques leídos). Se conserva la consulta acotada y no se cambió código. [Tabla y límites](docs/DATABASE.md#comparación-de-señales-repetidas)
- **Estado.** El paso pendiente de `medir-riesgos` queda **cerrado**.
- **Siguiente paso.** Sigue pendiente confirmar las cuotas facturables de Neon para decidir la primera carga de Atlántico (ver PLAN.md, tarea 10.2).

### Evaluación de solo lectura de Cundinamarca

- **Consulta.** El 1 de enero de 2027, `secop:inspect --candidates --json` consultó el dataset `jbjy-vk9h` para la semana del 12 al 19 de enero de 2026 (fin excluido): Bogotá 33.925, Valle del Cauca 13.958, Atlántico 4.437, Cundinamarca 5.746 y Santander 4.631 filas de origen.
- **Ventanas e IDs.** El desglose diario de Cundinamarca propuso 12–16 de enero (3.617 filas) y 16–19 de enero (2.129). `--check-ids` confirmó igual número de IDs únicos en cada ventana, con cero IDs repetidos y cero filas duplicadas.
- **Almacenamiento aislado.** PGlite midió deltas de 3.055.616 y 1.818.624 bytes, cada uno en una base independiente desde 7.955.387 bytes. Su suma aritmética es 4.874.240 bytes, no una medición conjunta acumulada. Los ensayos solo cubren contratos e índices; excluyen procesos, modificaciones, ejecución y checkpoint.
- **Seguridad y estado.** No se usó `--apply`, no se conectó a Neon y no hubo escritura persistente. No se avanzó cursor ni checkpoint; `nextAfter` no aplica a estas inspecciones. Cundinamarca continúa como alcance de solo lectura; 9.5 y 10.2 siguen pendientes de contrastar almacenamiento y cómputo facturables de Neon antes de decidir una carga. [Detalle](docs/DATABASE.md#medición-aislada-de-cundinamarca-por-ventanas).

### Evaluación de solo lectura de Norte de Santander

- **Selección.** Tras evaluar los territorios del plan, se compararon agregados públicos de la semana común. Norte de Santander contó 3.870 filas, el mayor volumen entre los departamentos no medidos por debajo del límite de 5.000.
- **Fuente y ventana.** El dataset SECOP II `jbjy-vk9h` se consultó para la sede exacta `Norte de Santander`, con `fecha_de_firma >= 2026-01-12T00:00:00` y `< 2026-01-19T00:00:00`. El recuento por día fue 233, 561, 563, 654, 819, 735 y 305.
- **IDs y almacenamiento.** `--check-ids` encontró 3.870 IDs únicos, cero IDs repetidos y cero filas duplicadas. PGlite en memoria cargó 3.870 contratos y midió +3.497.984 bytes, de 7.955.387 a 11.453.371; incluye contratos e índices y excluye procesos, modificaciones, ejecución y checkpoint.
- **Seguridad y validación.** No se usó `--apply` ni `.env`, no hubo conexión ni escritura a Neon y no se avanzó cursor o checkpoint. No se observó throttling. Pasaron 21 pruebas focalizadas del inspector y almacenamiento. [Detalle](docs/DATABASE.md#medición-aislada-de-norte-de-santander).

### Evaluación de solo lectura de Tolima

- **Selección.** El agregado público de la semana común se comparó con los departamentos ya medidos excluidos. Tolima fue el mayor volumen restante bajo el límite de 5.000, con 3.793 filas; el siguiente fue Bolívar, con 3.195.
- **Fuente y ventana.** Dataset SECOP II `jbjy-vk9h`, sede exacta `Tolima`, con `fecha_de_firma >= 2026-01-12T00:00:00` y `< 2026-01-19T00:00:00`. Los recuentos diarios del 12 al 18 fueron 143, 635, 754, 744, 794, 566 y 157.
- **IDs y almacenamiento.** La verificación encontró 3.793 filas, 3.793 IDs únicos y cero IDs repetidos o filas duplicadas. El ensayo PGlite en memoria cargó 3.793 contratos y midió +3.252.224 bytes (7.955.387 → 11.207.611); incluye contratos e índices, con `processId` nulo, y excluye procesos, modificaciones, ejecución y checkpoint. No es una estimación de facturación de Neon ni garantía de producción.
- **Seguridad y estado.** Se usaron consultas públicas sin credenciales; no se observó throttling. No se usó `--apply`, no se conectó ni escribió en Neon y no se avanzó cursor o checkpoint. [Detalle](docs/DATABASE.md#medición-aislada-de-tolima).

### Evaluaciones regionales de solo lectura: Bolívar, Boyacá, Meta y Magdalena

- **Fuente y alcance.** El 1 de enero de 2027, consultas públicas al dataset SECOP II `jbjy-vk9h` cubrieron cada sede exacta entre `2026-01-12T00:00:00` (incluido) y `2026-01-19T00:00:00` (excluido). Los agregados fueron Bolívar 3.195, Boyacá 2.647, Meta 2.058 y Magdalena 2.036 filas. Las cuentas diarias del 12 al 18 fueron, respectivamente: Bolívar 94, 726, 786, 532, 624, 431, 2; Boyacá 87, 495, 525, 533, 796, 196, 15; Meta 23, 355, 428, 441, 468, 285, 58; Magdalena 92, 375, 536, 235, 448, 218, 132.
- **Unicidad y almacenamiento.** En cada territorio, las filas de origen coincidieron con los IDs únicos y hubo cero IDs repetidos y cero filas duplicadas. Las mediciones PGlite separadas comenzaron en 7.955.387 bytes y midieron deltas de 2.760.704 (Bolívar), 2.154.496 (Boyacá), 1.712.128 (Meta) y 1.712.128 (Magdalena). Incluyen contratos e índices, con `processId` nulo; excluyen procesos, modificaciones, ejecución y checkpoint. Los ensayos no son acumulativos ni representan facturación de Neon o tamaño de producción.
- **Estado en ese corte.** No se usó `.env` ni `--apply`, no hubo conexiones o escrituras externas, y no se avanzó cursor o checkpoint. No se observó throttling, ni se ejecutaron Actions o despliegues. Huila apareció con 1.846 filas en el agregado posterior y quedó como candidato; su validación posterior se registra a continuación. [Detalle reproducible de las cuatro evaluaciones previas](docs/DATABASE.md#evaluaciones-aisladas-de-bolívar-boyacá-meta-y-magdalena).

### Evaluación de solo lectura de Huila

- **Fuente y ventana.** El 1 de enero de 2027 se consultó SECOP II `jbjy-vk9h` para la sede exacta `Huila`, con `fecha_de_firma >= 2026-01-12T00:00:00` y `< 2026-01-19T00:00:00`. El origen devolvió 1.846 filas (<5.000). Los conteos diarios del 12 al 18 fueron 55, 301, 357, 315, 536, 261 y 21.
- **IDs y almacenamiento.** Se conciliaron 1.846 filas y 1.846 IDs únicos, con cero IDs repetidos y cero filas duplicadas. PGlite en memoria cargó las filas en una base independiente: 7.955.387 → 9.593.787 bytes, delta +1.638.400. Cubre contratos e índices, con `processId` nulo; excluye procesos, modificaciones, ejecución y checkpoint. No es una estimación de facturación de Neon ni garantía de producción.
- **Seguridad y progreso.** Se usó el endpoint público sin credenciales; no hubo `.env`, `--apply`, Neon, escrituras externas, avance de cursor/checkpoint, throttling, Actions ni despliegues. Huila ya está validado para esta ventana; el agregado posterior identifica a Cesar (1.191 filas) como siguiente candidato, aún pendiente de validación. [Detalle y caveats](docs/DATABASE.md#medición-aislada-de-huila).

### Evaluaciones de solo lectura de Cauca, Casanare y Nariño

- **Fuente y ventana.** El 1 de enero de 2027, consultas públicas al dataset SECOP II `jbjy-vk9h` usaron las sedes exactas y el intervalo de firma `[2026-01-12T00:00:00, 2026-01-19T00:00:00)`. Cauca tuvo 1.715 filas; Casanare, 1.602; Nariño, 1.420.
- **Conteos diarios e IDs.** Del 12 al 18 de enero: Cauca 43, 344, 200, 276, 338, 328, 186; Casanare 11, 184, 302, 375, 407, 307, 16; Nariño 65, 226, 379, 323, 263, 94, 70. Para cada departamento, filas de origen = IDs únicos y hubo cero IDs repetidos y cero filas duplicadas.
- **Almacenamiento y límites.** Las corridas PGlite independientes partieron cada una de 7.955.387 bytes y midieron +1.572.864 (Cauca), +1.490.944 (Casanare) y +1.400.832 (Nariño). Incluyen contratos e índices, con `processId` nulo; excluyen procesos, modificaciones, ejecución y checkpoint. Los bytes locales no representan facturación de Neon ni garantizan el tamaño de producción.
- **Seguridad y siguiente paso.** Se usó la fuente pública sin credenciales; no hubo `.env`, `--apply`, Neon, escrituras externas, avance de cursor/checkpoint, throttling, Actions ni despliegues. El agregado siguiente ubica a Cesar en 1.191 filas; su evaluación detallada sigue pendiente. [Detalle](docs/DATABASE.md#evaluaciones-aisladas-de-cauca-casanare-y-nariño).
