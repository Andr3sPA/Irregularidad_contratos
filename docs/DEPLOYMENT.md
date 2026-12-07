# Despliegue a 0 COP

Cuotas consultadas el 25 de noviembre de 2026. Revalidar consola y términos antes de crear recursos.

| Servicio | Límite y decisión |
|---|---|
| Vercel Hobby | Uso personal no comercial. Fluid Compute Node hasta 300 s de función; 4 CPU-h, 360 GB-h de memoria y 1 millón de invocaciones incluidas. Cron hasta 100 definiciones por proyecto, una ejecución diaria por definición y precisión por hora. Usar lotes con presupuesto inicial de 30 s y caché en lecturas públicas. [Hobby](https://vercel.com/docs/plans/hobby) · [Funciones](https://vercel.com/docs/functions/limitations) · [Uso](https://vercel.com/docs/functions/usage-and-pricing) · [Cron](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing) |
| Neon Free | 1 GB por proyecto, 100 CU-h mensuales por proyecto, 100 proyectos, hasta 2 CU y 5 GB mensuales de transferencia saliente según la guía. Usar capacidad y transferencia de un solo piloto, scale-to-zero y consultas acotadas. Las condiciones revisadas remiten al plan elegido y contemplan cuentas de organizaciones, sin exclusividad personal explícita como Hobby. Revisar términos aplicables y alcance de datos antes de publicación comercial. [Precios](https://neon.com/pricing) · [Transferencia](https://neon.com/blog/how-to-make-the-most-of-neons-free-plan) · [Términos](https://neon.com/platform-terms) |
| GitHub Actions | Linux estándar gratuito en repos públicos. GitHub Free privado incluye 2.000 min/mes y 500 MB de artefactos compartidos con Packages. Los schedules requieren rama principal, sufren retrasos y en repos públicos se desactivan tras 60 días sin actividad. Limitar minutos, retención y concurrencia y revisar presupuestos. La gratuidad documentada depende de visibilidad y runner. [Facturación](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Eventos](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) |

Inicialmente probar PostgreSQL local o Neon Free. Para publicar, confirmar elegibilidad Hobby y acceso de la integración Git al repositorio. Importar repo en [Vercel](https://vercel.com/new), seleccionar Hobby, configurar Node elegido y secretos de cada ambiente, realizar migraciones versionadas con permisos separados y ejecutar smoke test en producción. Usar dominio incluido. Configurar solo cuentas Free/Hobby, runners estándar y ningún add-on facturable.

Preferir Actions para CI y ejecución programada del CLI Node si la cuota del repo lo permite. Vercel Cron es alternativa diaria con ruta autenticada, y la ejecución manual es alternativa operativa. Evitar dos programadores simultáneos. Proponer avisos al 60% y pausa de nuevas importaciones al 80% de almacenamiento, cómputo o transferencia mensuales, una vez implementada su medición. Aumentar la muestra solo con márgenes medidos.

Si Hobby queda descartado comercialmente, evaluar Cloudflare Workers Free (100.000 solicitudes dinámicas diarias y 10 ms de CPU por invocación según documentación), haciendo pruebas de compatibilidad del adaptador, base de datos, autenticación y bundle. Si la prueba falla, queda disponible Next.js y PostgreSQL autoalojados sobre infraestructura existente para un piloto local. [Cloudflare Next.js](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) · [Límites](https://developers.cloudflare.com/workers/platform/limits/) · [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting).

Antes del primer despliegue, presentar el inventario final. Para el portal público con base de datos se prevé DATABASE_URL como única variable de servicio. Si la ingesta corre fuera de Vercel, sus credenciales se configuran únicamente en el ejecutor correspondiente. Google y el cron autenticado se mantienen opcionales.

## Workflow del piloto

`.github/workflows/secop-pilot.yml` admite ejecución manual y un cron diario a las 03:23 en Bogotá. Corre en la rama predeterminada con un runner Ubuntu estándar, permisos de lectura del repositorio y una ejecución activa por grupo. Cada job tiene 12 minutos de límite y procesa hasta cinco lotes de 100 contratos. El máximo teórico del cron es 372 minutos en un mes de 31 días, sin contar ejecuciones manuales ni otros workflows. Confirmar el saldo de la cuenta y mantener deshabilitado el uso facturable antes de habilitar el secreto. La hora real puede variar. [Facturación de Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Eventos y horarios](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

El workflow requiere el secreto `DATABASE_URL` en GitHub Actions. Este es el mismo nombre que usa el CLI. Preferir una conexión Neon de un rol con acceso únicamente a los datos y el checkpoint del piloto, con la migración ya aplicada. El CLI ejecuta consultas públicas de Socrata y registra recuentos sin secretos. Cuando termina un ciclo, la siguiente ejecución empieza una nueva relectura del mismo alcance. Las fallas dejan un resumen de corrida y el cursor confirmado permite reanudar.

El preflight falla con una anotación de error si `DATABASE_URL` falta o contiene solo espacios. Por tanto, la instalación y la sincronización no se ejecutan y Actions marca el job como fallido; el paso final registra el fallo en el resumen. No se imprime el valor de la URL. Un job `sync` completado demuestra que el comando terminó sin error, pero no necesariamente que hubiera filas nuevas: revisar el resumen y el resultado del paso **Sincronizar hasta cinco lotes**.

Antes de configurar el secreto, publicar la rama, validar el presupuesto de la cuenta y confirmar el alcance autorizado del rol. En el repositorio, abrir **Settings → Secrets and variables → Actions → New repository secret**, registrar `DATABASE_URL` y ejecutar manualmente desde **Actions → Sincronización del piloto SECOP II → Run workflow**. Confirmar el resumen y la primera corrida programada. La alternativa gratuita es mantener el CLI manual con el .env local. [Secretos de GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions).

El CLI pausa la escritura cuando `pg_database_size` alcanza 800.000.000 bytes. Este valor mide la base PostgreSQL y sirve como corte preventivo. Las métricas de facturación de almacenamiento, transferencia y cómputo del proyecto se revisan por separado en la consola Neon. La prueba local confirmó un tamaño PostgreSQL cercano a 14 MB. [Plan Neon](https://neon.com/pricing).

Esta configuración pertenece al ejecutor de ingesta. El primer despliegue en Vercel conserva la aprobación independiente y la revisión final de variables.

## Inventario de variables del portal y revisión previa

Validación local del 27 de noviembre de 2026. El build se genera con credenciales de servicio vacías. El portal público consume una sola variable de servicio, `DATABASE_URL`, en el servidor. Las credenciales Socrata corresponden exclusivamente al CLI y quedan opcionales para consultas públicas. `DATABASE_URL_UNPOOLED` queda reservada para migraciones cuando haga falta una conexión directa. OAuth y cron de Vercel permanecen diferidos.

| Entorno | Variable | Valor y criterio |
|---|---|---|
| Desarrollo e ingesta local | DATABASE_URL | Conexión local existente con permisos de escritura para el CLI. |
| Vercel Production | DATABASE_URL | Conexión Neon de solo lectura para las tablas públicas del piloto. |
| Vercel Preview | DATABASE_URL | Opcional. Si se habilita para probar páginas dinámicas, usar conexión de solo lectura al entorno de pruebas. |
| GitHub Actions | DATABASE_URL | Secreto atribuido a un rol de ingesta con permisos acotados. Validación remota pendiente. |

La comprobación de permisos de la conexión local confirmó SELECT, INSERT, UPDATE y DELETE sobre contratos. Antes de desplegar, preparar una conexión distinta de solo lectura bajo el **mismo nombre** de variable en Vercel. Se puede usar el mismo proyecto Neon Free, sin contratar otro servicio. Alternativa gratuita mientras se habilita el rol: continuar con la prueba local sin exponer un entorno público.

1. En la consola Neon, abrir el proyecto y la base que contienen el piloto. Desde una sesión administrativa, crear un rol SQL dedicado, por ejemplo `portal_reader`, sin membresía administrativa y con contraseña fuerte generada localmente. Guardar la contraseña de forma privada. Usar el proceso de gestión de roles SQL de Neon. Los roles creados desde la consola o API de administración pueden heredar `neon_superuser`.
2. Conceder `CONNECT` a la base si procede, `USAGE` en `public` y `SELECT` sobre `secop_ii_contracts`, `secop_ii_processes`, `secop_ii_modifications` y `secop_ii_execution_rows`. Conservar sin permisos de escritura ni de acceso al checkpoint. Las rutas actuales consultan contratos, modificaciones y ejecución; la tabla de procesos se incluye para la relación contractual. Confirmar la conexión agrupada con SSL.
3. Desde una sesión del rol, comprobar lectura de contratos y verificar con `has_table_privilege` la ausencia de INSERT, UPDATE y DELETE. Probar las rutas dinámicas con esa conexión antes del despliegue.
4. Tras la aprobación, en Vercel registrar esa cadena como `DATABASE_URL` en **Settings → Environment Variables → Production**. Mantenerla del lado servidor y fuera del chat, los logs y Git. Alinear Node con `.nvmrc` y activar únicamente el plan Hobby si el uso es personal y no comercial. [Roles de Neon](https://neon.com/docs/manage/roles) · [Variables de Vercel](https://vercel.com/docs/environment-variables) · [Node en Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) · [Hobby](https://vercel.com/docs/plans/hobby).

La aplicación valida filtros, parametriza SQL, proyecta campos de salida y restringe destinos de enlaces. Se añadieron cabeceras de navegación para marcos, tipos de contenido, referentes y permisos del navegador. El límite HTTP distribuido aún requiere configuración y verificación. Vercel documenta una regla WAF incluida para Hobby. Configurar y probar esa regla al habilitar el proyecto, manteniéndose dentro de los recursos incluidos. [WAF en Vercel](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting).

Quedan pendientes la verificación de presupuestos y elegibilidad de la cuenta, push, ejecución remota de Actions en la rama predeterminada y aprobación explícita del primer despliegue.

### Credencial de producción verificada

El rol SQL `portal_reader` ya existe en Neon. Una conexión real con ese rol leyó las cuatro tablas autorizadas y los 5.000 contratos. Se comprobó la ausencia de INSERT, UPDATE, DELETE, TRUNCATE y CREATE en el esquema público, además de la falta de acceso de lectura al checkpoint. Pasaron 22 casos de Playwright con esa conexión como única variable de servicio.

La cadena se guardó fuera del repositorio y de OneDrive en `%LOCALAPPDATA%\IrregularidadContratos\vercel-production.env`. Al aprobar el despliegue, usar el valor de DATABASE_URL de ese archivo en el entorno Production de Vercel. El .env del proyecto conserva las credenciales de desarrollo e ingesta.

## Entrega del piloto para despliegue manual

El usuario realiza el despliegue. La validación local queda lista. El portal público requiere `DATABASE_URL` como única variable en Vercel Production. Usar el valor de solo lectura del archivo privado `%LOCALAPPDATA%\IrregularidadContratos\vercel-production.env`. El .env de desarrollo e ingesta no requiere cambios. Actions se configura y verifica por separado.

1. Importar el repositorio desde la cuenta personal Hobby si el uso cumple sus términos. Seleccionar `main`, el preset Next.js y Node 22. Comprobar que se seleccionó el último commit que se quiere publicar.
2. Registrar `DATABASE_URL` solo del lado servidor en Production. Si se configura Preview, usar una conexión de lectura al entorno de pruebas. Desplegar y comprobar Inicio, Contratos, Estadísticas, Riesgos y Metodología. Confirmar la cobertura publicada: Antioquia (5.000 firmas del 1 al 9 de enero de 2026), Caldas (1.545), Quindío (3.062) y Risaralda (2.956), estos tres últimos del 12 al 18 de enero de 2026.
3. Verificar la configuración del límite HTTP en el panel del proyecto y revisar los presupuestos de Vercel y Neon. Registrar el commit, fecha y URL del despliegue para que pueda verificarse desde fuera. [Integración Git](https://vercel.com/docs/git/vercel-for-github) · [Variables](https://vercel.com/docs/environment-variables).

## Ensayo de recuperación

El build actual y una copia limpia del código de la revisión 2de82d4 sirvieron las mismas cinco rutas esperadas contra Neon usando el rol de lectura. La revisión anterior se compiló en una carpeta temporal, con el lockfile comprobado. El ensayo no cambió la rama ni el despliegue. Vercel Hobby admite volver al despliegue inmediatamente anterior. Revisar el entorno asociado al despliegue anterior antes de confirmar el rollback. [Instant Rollback](https://vercel.com/docs/instant-rollback).

Se realizó un ensayo independiente de restauración en PostgreSQL embebido con PGlite, en memoria. Se aplicaron las cuatro migraciones y se leyó una copia consistente de las cuatro tablas públicas de Neon mediante una transacción de solo lectura. El snapshot local restauró 5.000 contratos, 43 procesos, 104 modificaciones y 704 filas de ejecución. Coincidió también la suma decimal de los valores reportados. La prueba cubre la copia de datos del portal y deja pendiente el ensayo de restauración desde el historial de una rama de Neon. Para ese ensayo, crear una rama aislada desde un punto disponible y comparar recuentos antes de utilizar sus datos. La compatibilidad del snapshot utilizado se limita a PGlite. [PGlite](https://pglite.dev/docs/api) · [Recuperación en Neon](https://neon.com/blog/database-recovery-strategies-to-help-you-sleep-at-night).

## Rendimiento en Vercel Hobby

Next.js reutiliza cuatro resultados públicos de cardinalidad fija: cobertura del buscador, estadísticas, relaciones y señales. El intervalo de revalidación es de 300 segundos. Las páginas siguen renderizando en el servidor y una solicitud posterior al intervalo revalida la caché. Los filtros, los resultados individuales y el CSV siguen consultando datos actuales. Los listados evitan precargar las fichas de cada fila.

En cada ampliación, comparar lecturas en frío y en caliente, comprobar el contenido visible y revisar CPU activa, invocaciones y transferencia en el panel de Vercel. Una intervención que retire datos o cambie reglas debe incluir una comprobación de invalidación antes de liberar el cambio. Las versiones de las claves pueden incrementarse al cambiar la forma de los datos o suprimir datos de forma planificada.

El trabajo actual utiliza Vercel Hobby para pruebas. Antes de habilitar monetización con anuncios, confirmar la elegibilidad del uso o elegir un plan o alojamiento que permita el uso comercial. [Cuotas Hobby](https://vercel.com/docs/plans/hobby) · [Términos de Vercel, sección 4](https://vercel.com/legal/terms#4-hobby-plan) · [Caché de Next.js](https://nextjs.org/docs/app/guides/caching-without-cache-components).

## Publicación por etapas de Caldas y Quindío

Primero comprobar en producción que el buscador muestra la cobertura por departamento y fechas (cambio 9.4), e inspeccionar el panel de Neon para verificar el margen disponible. Usar `npm run db:storage` desde la carpeta local antes y después de cada departamento. Comparar la medición lógica con la del panel. Conservar el resultado previo y el recuento de Socrata del mismo día.

Desde la carpeta local, verificar la versión pública con `npm run portal:check -- --url=https://tu-dominio --department=Antioquia`. El comando usa el Chromium de Playwright y comprueba que Contratos, Estadísticas y Riesgos muestran la misma cobertura. Tras cargar cada lote territorial, repetir con Caldas o Quindío para confirmar que ya figura. Reemplazar tu-dominio por el origen del despliegue, sin rutas ni credenciales. Es una verificación de solo lectura y no requiere variables. Si falta el navegador, se instala con `npx playwright install chromium`.

Cargar primero Caldas en ejecuciones de hasta cinco lotes de cien filas. Repetir el mismo comando hasta que la salida indique `exhausted: true`. Conciliar la cantidad cargada, abrir el buscador con el filtro territorial y comprobar fechas y fuentes. Solo después, repetir el proceso con Quindío:

```sh
npm run secop:pilot -- --scope=caldas --limit=5000 --batches=5 --apply
npm run secop:pilot -- --scope=quindio --limit=5000 --batches=5 --apply
```

La ingesta consulta el tamaño lógico antes de iniciar y antes de escribir cada lote. Se pausa a partir de 799.000.000 bytes para reservar 1 MB por debajo del corte operativo de 800.000.000 bytes. El margen es conservador frente al ensayo aislado y no representa la cuota del proveedor. Si la carga se pausa, revisar el almacenamiento y conservar el checkpoint para continuar. Los agregados del portal pueden tardar hasta el siguiente ciclo de revalidación en reflejar la carga.

### Conciliar cada ventana cargada

Usar `npm run secop:reconcile -- --scope=caldas` antes de la carga para registrar el punto de partida. Al terminar, repetir con `--require-complete` y luego hacer lo mismo con `--scope=quindio`. El modo estricto devuelve error si los recuentos de la fuente, los contratos almacenados en la ventana y el checkpoint difieren, o si la fuente aún no se ha agotado. La comprobación concilia cantidades, usa la conexión local existente y solo lee datos. Sirve para ventanas completas como las propuestas para Caldas y Quindío. El piloto parcial de Antioquia se consulta en modo informativo.

El informe muestra la primera y la última firma almacenadas dentro de la ventana. Ambas son `null` si no hay contratos. `diferenciaLocalRespectoFuente` resta las filas de origen del recuento local. Un valor negativo indica que el recuento local es menor.

Para guardar una salida estable en automatizaciones, usa `npm run --silent secop:reconcile -- --scope=caldas --json`. El informe incluye `pendientes`, con los motivos que impiden conciliar la ventana. Con `--require-complete`, el comando emite el informe y termina con código 1 si hay pendientes.

El campo `checkpoint` muestra la revisión guardada, el recuento de filas vinculadas a un proceso y el cursor confirmado de firma e ID. Si la ventana todavía no tiene checkpoint, el campo vale `null`. Un checkpoint recién iniciado tiene revisión cero y el cursor vacío.
