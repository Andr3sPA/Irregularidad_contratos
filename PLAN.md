# Plan maestro de contratación pública de Colombia

26 de noviembre de 2026 · Fase 1 completada. Fase 4 completada para el piloto. Sigue el tablero de estadísticas.

## Objetivo y alcance

Construir un portal público colombiano, en español, para consultar contratos, entidades, proveedores y proyectos vinculados por identificadores oficiales. Ingerir exclusivamente información oficial para los registros contractuales, preservar la procedencia y explicar señales verificables de riesgo. Las noticias serán contexto secundario con enlace y confianza de vinculación.

El piloto propuesto abarca contratos SECOP II firmados en Antioquia durante enero de 2026, con tope operativo inicial de 5.000 contratos. El filtro usa la ubicación de la entidad según el dataset y debe etiquetarse así. Si se alcanza el tope, publicar el corte y señalar cobertura parcial. SECOP I se incorpora después de validar el piloto, con una ventana equivalente y reconciliación explícita. La ampliación será por ventanas y territorio, medida con consumo real.

## Requisitos

- Buscador público con número, entidad, proveedor, objeto, departamento, municipio, fecha, valor, modalidad, estado y sector, con orden y paginación reproducibles.
- Fichas indexables con enlace oficial, fechas, estado, modalidad, objeto, valores, adiciones, prórrogas, documentos e historial disponibles. Identificar dato original, derivado o ausente. Directorios, perfiles y estadísticas para consultar volumen, evolución, distribución, concentración y relaciones contractuales.
- Portada, contratos, entidades, proveedores, estadísticas, riesgos, metodología y fuentes accesibles sin cuenta. Login, perfil, favoritos, búsquedas guardadas, listas, preferencias y administración como ampliación opcional posterior, con roles USER y ADMIN. Escrituras oficiales y analíticas reservadas a servicios internos.
- Interfaz responsive, sobria y accesible a teclado, fechas es-CO y moneda original con COP cuando corresponda. Toda métrica publica periodo, universo, fuentes, denominador y corte. Sectores UNSPSC y sector institucional se muestran por separado.
- Costo externo de 0 COP, componentes sustituibles, degradación ante caída externa, privacidad por diseño, consultas acotadas y trazabilidad reproducible.

## Diseño

Un proyecto Next.js App Router en TypeScript estricto, React, Tailwind y componentes shadcn/ui según uso. Vercel ejecuta Node.js y Neon sirve PostgreSQL mediante repositorios Drizzle. Zod valida entradas, fuente y entorno. Recharts y TanStack Table se incorporan cuando sus pantallas los requieran. Vitest, ESLint y Playwright cubren la entrega. Véanse [arquitectura](docs/ARCHITECTURE.md), [datos](docs/DATABASE.md), [fuentes](docs/DATA_SOURCES.md), [entorno](docs/ENVIRONMENT.md), [metodología](docs/RISK_METHODOLOGY.md) y [despliegue](docs/DEPLOYMENT.md).

Compatibilidad inicial documentada para Next.js 16 y Neon/Drizzle. Antes de instalar se verificarán versiones publicadas, soporte Node LTS en Windows, CI y Vercel, engines y peer dependencies de Next, React, Tailwind, Drizzle, Neon, Zod, Vitest y Playwright. Se fijará un runtime común y se versionará package-lock.json. [Next.js](https://nextjs.org/docs/app/getting-started/installation) · [Drizzle y Neon](https://orm.drizzle.team/docs/connect-neon).

## Fases y criterios de aceptación

| ID | Depende de | Estado | Tarea y comprobación |
|---|---|---|---|
| 0.1 | — | COMPLETADO | Inventario Git, archivos, entorno y herramientas sin imprimir valores. |
| 0.2 | 0.1 | COMPLETADO | Catálogo, solicitudes reales de lectura, límites gratuitos, compatibilidad documental y pendientes registrados. |
| 0.3 | 0.2 | COMPLETADO | Revisar y aprobar arquitectura, piloto, presupuesto y fases con el usuario. |
| 1.1 | 0.3 | COMPLETADO | Verificar matriz de versiones, fijar Node, inicializar Next, TypeScript, Tailwind y ESLint. npm ci reproduce el entorno. |
| 1.2 | 1.1 | COMPLETADO | Crear navegación, inicio, rutas base públicas y estados vacíos responsive sin cifras ficticias. Playwright valida acceso público y navegación móvil. |
| 1.3 | 1.1 | COMPLETADO | Configurar Drizzle, Zod y entorno por capacidad. Build sin credenciales, error explícito cuando un proceso con DB carece de configuración y conexión de prueba Free si está disponible. |
| 1.4 | 1.2, 1.3 | COMPLETADO | Configurar Vitest, Playwright y scripts de calidad. Ejecutar todos los controles. |
| 2.1 | 1.4 | COMPLETADO | Perfilar claves, joins, nulos, moneda, semántica y marcas de cambio con lecturas acotadas; validar licencia y matriz de mapeo. |
| 2.2 | 2.1 | COMPLETADO | Migrar esquema del piloto y crear adaptadores SECOP II contratos y procesos, validación y lotes. Repetir lote y comprobar conteos y procedencia. |
| 2.3 | 2.2 | COMPLETADO | Importar piloto, medir cobertura y consumo. Integrar SECOP I en ventana equivalente y verificar duplicados, cancelaciones y joins ambiguos. |
| 2.4 | 2.3 | COMPLETADO | Evaluar y agregar por disponibilidad adiciones, ejecución, PAA y referencias a documentos. Validar cardinalidad y reportar campos faltantes. |
| 3.1 | 2.2 | COMPLETADO | Buscador con filtros, orden y cursor. E2E prueba URLs compartibles, filtros combinados, errores y límites de página. |
| 3.2 | 3.1 | COMPLETADO | Fichas y directorios con procedencia, historial, enlaces e indexación. Publicar códigos SECOP de proveedores y probar la exposición de campos. Mantener la incorporación de nombres sujeta a validación de publicabilidad. |
| 4.1 | 3.2, 2.4 | COMPLETADO | Calibrar reglas, versionar umbrales y ejecutar casos positivos, negativos, límite y faltantes. |
| 4.2 | 4.1 | COMPLETADO | Explorador y metodología pública. Cada hallazgo reproduce su cálculo y enlaza evidencia autorizada. |
| 5.1 | 4.2 | COMPLETADO | Dashboard con agregados, periodos, cobertura y agrupaciones. Conciliar frente a SQL del universo cargado. |
| 5.2 | 5.1 | COMPLETADO | Relaciones entidad-proveedor y comparaciones por cohorte. Evaluar grafo accesible y fuentes territoriales. |
| 5.3 | 5.1 | EN VALIDACIÓN | Evaluar noticias por separado: licencia de cada campo, precisión en una muestra revisada y carga. El conjunto oficial SECOP II de multas y sanciones se muestra como evidencia complementaria de solo lectura en fichas de contrato, excluyendo nombres personales y sin concluir firmeza jurídica. La consulta pública se reutiliza con caché de 300 segundos. Falta revisar expedientes, estados y coincidencia con el piloto completo. GDELT sigue como candidato de descubrimiento, no como dependencia de lanzamiento. |
| 6.1 | 3.2, 0.3 | PENDIENTE | Fase opcional. Si se aprueban cuentas, evaluar autenticación gratuita con Google como opción diferida. Probar inicio, cierre y rechazo de acceso por rol. |
| 6.2 | 6.1 | PENDIENTE | Perfil, favoritos, búsquedas, listas, preferencias y panel operativo. Probar propiedad y rechazo de mutaciones de datos oficiales. |
| 7.1 | 2.3 | COMPLETADO | Automatizar lotes con checkpoint, bloqueo concurrente, reintentos y conciliación. Probar 429, timeout, caída, reanudación y reejecución. Las esperas excesivas de `Retry-After` se acotan a 5 segundos y conservan el máximo de tres intentos. |
| 7.2 | 7.1 | EN VALIDACIÓN | Medir cuotas, fallar el preflight si falta DATABASE_URL, registrar fallos operativos y validar ejecuciones manual/programada autorizadas. |
| 8.1 | 5.2, 7.2 | EN VALIDACIÓN | Confirmar elegibilidad y presupuestos, validar seguridad, desplegar y probar producción con Neon Free. |
| 8.2 | 8.1 | EN VALIDACIÓN | Simular rollback de aplicación y restauración en entorno aislado, verificar cobertura y actualizar seguimiento. |

Estados válidos: PENDIENTE, EN PROGRESO, EN VALIDACIÓN, COMPLETADO y BLOQUEADO. Una dependencia pendiente mantiene la tarea PENDIENTE hasta que resulte ejecutable. Las ampliaciones de cobertura requieren verificación de consumo y calidad.

## Pruebas y seguimiento

Después de cada tarea relevante ejecutar pruebas correspondientes, lint y typecheck. Al cerrar cada fase de código ejecutar `npm run test`, `npm run lint`, `npm run typecheck`, `npm run build` y Playwright para los flujos afectados. Cubrir precisión decimal, identidad, deduplicación, campos nulos, cursor con empates, concurrencia, autorización, SSRF, XSS, accesibilidad y caída/reanudación. Usar fixtures identificadas exclusivamente en pruebas y comprobar la integración con lecturas reales acotadas. Corregir fallos antes de avanzar; registrar bloqueos externos y continuar tareas independientes autorizadas.

En cada sesión leer PLAN, PROGRESS, DECISIONS y documentación relevante, revisar Git y comprobar criterios. Tras cada entrega actualizar PROGRESS y estados, registrar decisiones y hacer commit y push. La aprobación expresa de 0.3 habilita la fase 1.

## Ampliación territorial de SECOP II

La unidad de expansión será fuente, territorio de registro de la entidad y ventana de firma con inicio incluido y fin excluido. La sede publicada por SECOP II no identifica dónde se ejecutó el contrato. Las comparaciones usarán la misma ventana, modalidades y denominadores explícitos.

| ID | Depende de | Estado | Tarea y criterio de aceptación |
| --- | --- | --- | --- |
| 9.1 | 2.2 | COMPLETADO | Dimensionar los territorios mediante una consulta oficial de agregados. Verificar etiquetas y probar lectura sin credenciales. |
| 9.2 | 9.1, 7.1 | COMPLETADO | Parametrizar territorio y ventana mediante una lista validada. Aislar checkpoints por fuente, territorio y ventana y preservar el de Antioquia. Probar empate de fecha, cursor, reanudación, reejecución y aislamiento. |
| 9.3 | 9.2, 7.2 | COMPLETADO | Ensayar Caldas y Quindío del 12 al 18 de enero de 2026. Medir tamaño inicial y delta de tablas e índices en ambiente aislado, conciliar registros de origen, claves únicas y descartes, y probar enlaces oficiales de ambos grupos. |
| 9.4 | 9.3 | COMPLETADO | Exponer cobertura efectiva por fuente, territorio y fechas en portada, buscador, fichas, estadísticas y riesgos antes de cargar los lotes en la base pública. Probar selectores y mensajes de muestras parciales en Playwright. |
| 9.5 | 9.4, 10.2 | EN PROGRESO | Publicar el lote validado y añadir ventanas por etapas según almacenamiento y cómputo. Comparar la misma semana entre territorios cuando la cobertura sea comparable. El alcance `bogota` quedó definido como lectura territorial separada con el 12 al 18 de enero de 2026 y no habilita carga ni escrita. Evaluar la carga real según consumo y SECOP I como flujo separado. |

- **Primer lote propuesto.** La respuesta de origen del 27 de noviembre de 2026 contabilizó 1.545 registros para Caldas y 3.062 para Quindío del 12 al 18 de enero. Para el enero completo contabilizó 7.512 y 9.572 respectivamente. Son recuentos de filas de Socrata. La cantidad apta para publicación queda sujeta a validación, deduplicación y conciliación.
- **Segunda ampliación.** Risaralda añadió 2.956 contratos conciliados del 12 al 18 de enero de 2026. La cobertura publicada coincide con la semana común de Caldas y Quindío.
- **Vista previa más reciente.** Desde `CO1.PCCNTR.8967163`, la vista previa de evidencia de Risaralda devolvió los 6 contratos restantes, 2 modificaciones y cero filas de ejecución. `nextAfter` es `null`; la salida confirmó `wrote: false`.
- **Evaluación de Bogotá D.C. (7 de diciembre de 2026).** La consulta agrupada de origen contó 33.925 filas entre el 12 y el 18 de enero; cuatro días superan el límite inicial de 5.000 por ejecución. La comprobación read-only encontró 33.925 IDs únicos. Una medición local de todos los contratos bajo las migraciones actuales aumentó `pg_database_size` de 7.939.003 a 37.381.051 bytes: 29.442.048 bytes (28,078125 MiB) para los 33.925 contratos, con `processId` nulo y sin procesos, modificaciones, ejecución ni checkpoint. Es tamaño lógico PGlite, no facturación ni huella completa de una carga en Neon. No se consultó la facturación ni se crea un alcance de ingesta; 9.5 sigue en progreso hasta revisar consumo y relaciones complementarias. Véanse [la evaluación territorial](docs/DATA_SOURCES.md#evaluación-de-bogotá-dc-como-distrito) y [la medición reproducible](docs/DATABASE.md#medición-local-de-los-contratos-de-bogotá).
- **Optimización vigente.** Las portadas sin filtros de Entidades y Proveedores, los perfiles y las fichas usan caché pública de cinco minutos. Las búsquedas y páginas posteriores de los directorios consultan PostgreSQL al abrirse. Conservar 300 segundos como TTL inicial y medir las consultas y la facturación antes de reducirlo.
- **Siguientes candidatos.** Valle del Cauca y Atlántico amplían la evaluación hacia el Pacífico y el Caribe en la misma semana del Eje Cafetero. Cundinamarca permite evaluar el centro del país por separado de Bogotá y Santander amplía la evaluación hacia el nororiente. Los cuatro alcances quedan en vista previa. Antes de habilitar la carga, confirmar las etiquetas de SECOP II, conciliar los IDs y medir el almacenamiento con el ensayo aislado.
- **Medición de Atlántico y Santander.** La semana común quedó conciliada en PGlite para los dos alcances. Atlántico es el primer candidato para el ensayo completo por su menor volumen y delta medido. [Resultados y corridas](docs/DATABASE.md#medición-aislada-de-atlántico-y-santander).
- **Evaluación de Cundinamarca (1 de enero de 2027).** La consulta de solo lectura contó 5.746 filas para la semana común. Dos ventanas (12–16 y 16–19 de enero, fin excluido) conciliaron 3.617 y 2.129 IDs únicos y midieron deltas aislados de 3.055.616 y 1.818.624 bytes en PGlite. No se avanzó ningún cursor ni checkpoint, y no se escribió en Neon. La medición excluye procesos y evidencia; 9.5 sigue en progreso hasta revisar el consumo facturable y valorar relaciones complementarias. [Detalle reproducible](docs/DATABASE.md#medición-aislada-de-cundinamarca-por-ventanas).
- **Evaluación de Norte de Santander (1 de enero de 2027).** El agregado semanal contó 3.870 filas (<5.000) y fue el departamento no medido de mayor volumen entre los candidatos restantes. La verificación encontró 3.870 IDs únicos; PGlite midió +3.497.984 bytes para contratos e índices. El alcance sigue siendo de solo lectura; 9.5 continúa en progreso hasta contrastar el consumo facturable y las relaciones complementarias. [Detalle reproducible](docs/DATABASE.md#medición-aislada-de-norte-de-santander).
- **Evaluación de Tolima (1 de enero de 2027).** Tras excluir los departamentos ya medidos, el agregado de la semana común contó 3.793 filas para Tolima, el volumen restante más alto bajo el límite de 5.000. La verificación encontró 3.793 IDs únicos; PGlite midió +3.252.224 bytes para contratos e índices. No se avanzó cursor o checkpoint ni se escribió en Neon. [Detalle reproducible](docs/DATABASE.md#medición-aislada-de-tolima).
- **Evaluaciones de Bolívar, Boyacá, Meta y Magdalena (1 de enero de 2027).** Las cuatro consultas públicas cubrieron la misma ventana semanal, con 3.195, 2.647, 2.058 y 2.036 filas respectivamente; todos los IDs fueron únicos y no hubo duplicados. Los ensayos PGlite separados midieron +2.760.704, +2.154.496, +1.712.128 y +1.712.128 bytes para contratos e índices, respectivamente. No se avanzaron cursores ni checkpoints ni se escribió en Neon. [Resultados y límites](docs/DATABASE.md#evaluaciones-aisladas-de-bolívar-boyacá-meta-y-magdalena).
- **Evaluación de Huila (1 de enero de 2027).** La ventana común tuvo 1.846 filas, 1.846 IDs únicos y cero duplicados. Los conteos diarios del 12 al 18 de enero fueron 55, 301, 357, 315, 536, 261 y 21. Una medición PGlite independiente de contratos e índices aumentó 1.638.400 bytes (7.955.387 → 9.593.787). No se avanzó ningún cursor o checkpoint ni se escribió en Neon. El agregado público posterior identifica a Cesar (1.191 filas) como siguiente candidato, pendiente de validación detallada; también quedan pendientes la comprobación de consumo facturable y la valoración de relaciones complementarias. [Detalle y límites](docs/DATABASE.md#medición-aislada-de-huila).
- **Evaluaciones de Cauca, Casanare y Nariño (1 de enero de 2027).** Las tres sedes exactas sumaron 1.715, 1.602 y 1.420 filas, respectivamente, todas con IDs únicos y cero duplicados. Mediciones PGlite separadas de contratos e índices dieron +1.572.864, +1.490.944 y +1.400.832 bytes. No se avanzaron cursores ni checkpoints ni se escribió en Neon. Cesar (1.191 filas) es el siguiente departamento identificado en el agregado, aún sin validación detallada. [Resultados y límites](docs/DATABASE.md#evaluaciones-aisladas-de-cauca-casanare-y-nariño).
- **Límites.** Conservar los lotes de hasta 100 y el límite inicial de 5.000 registros por ejecución. Aplicar el corte operativo existente de 800.000.000 bytes con margen para el siguiente lote y comprobar consumo real en Neon, incluyendo índices, almacenamiento y cómputo. Si no cabe una ventana, acortarla y publicar su periodo efectivo. Ante HTTP 429, respetar la espera indicada y reanudar desde el checkpoint confirmado.
- **Credenciales.** SECOP II usa el mismo dataset nacional y la misma configuración de Datos.gov.co. El token existente puede reutilizarse si está configurado. La lectura pública de prueba también funcionó sin token. No se requieren variables nuevas ni servicios de pago para este plan.
- **Fuentes.** [SECOP II, Contratos Electrónicos](https://www.datos.gov.co/widgets/jbjy-vk9h), [límites de Socrata](https://dev.socrata.com/docs/app-tokens) y [Neon Free, 1 GB y 100 CU-horas mensuales por proyecto](https://neon.com/blog/neon-free-plan-1-gb-per-project).

## Retención y presupuesto de almacenamiento

| ID | Depende de | Estado | Tarea y criterio de aceptación |
| --- | --- | --- | --- |
| 10.1 | 2.2 | COMPLETADO | Registrar una línea base de tamaño de PostgreSQL, índices y cobertura con una herramienta de solo lectura. |
| 10.2 | 10.1, 9.3 | EN VALIDACIÓN | Simular caducidad con un corte explícito. Reportar contratos y tablas dependientes, hallazgos que necesitan conservar evidencia y efecto en cada territorio. Estimar crecimiento real por lote y contrastarlo con el panel de Neon o una API habilitada para el plan. |
| 10.3 | 10.2, 9.4 | EN VALIDACIÓN | Validar la política y la limpieza en una base aislada. Probar respaldo y restauración, integridad de referencias, reejecución y ausencia de reingesta de ventanas caducadas. Publicar fechas de cobertura antes de aplicar a datos públicos. |

- **Propuesta inicial.** Conservar el detalle de hasta 12 meses por fuente y territorio, con un corte explícito por fecha de firma. Proteger el piloto mientras no haya cobertura reciente comparable. Revisar si conviene conservar agregados mensuales históricos con fuente, periodo y recuento. Limpiar primero datos técnicos prescindibles y filas obsoletas verificadas, siguiendo las dependencias y preservando evidencia de hallazgos publicados.
- **Simulación 10.2.** Con el corte hipotético `2026-02-01`, el piloto reportó 12.563 candidatos, 6 protegidos por señales, 12.557 elegibles y 60 procesos que perderían todas sus referencias contractuales. Los elegibles comprenden 147 modificaciones y 744 filas de ejecución. La simulación fue de solo lectura y no representa el corte de 12 meses vigente ni autoriza limpieza.
- **Cobertura tras un corte simulado.** `npm run db:retention:preview -- --before=AAAA-MM-DD` muestra la primera y última firma que quedarían en cada departamento, incluidas las firmas antiguas protegidas por señales. Un departamento sin contratos restantes devuelve ambas fechas vacías (`null`).
- **Almacenamiento observado.** `pg_database_size` reportó 20.193.280 bytes lógicos. Es una medición de PostgreSQL, no la facturación de almacenamiento de Neon. La comparación de consumo del proveedor y del crecimiento por lote sigue pendiente.
- **Revalidación 10.2 (7 de diciembre de 2026).** Una nueva consulta de solo lectura confirmó 12.563 candidatos y 12.557 elegibles al corte `2026-02-01`: Antioquia 5.000/4.998, Caldas 1.545/1.544, Quindío 3.062/3.061 y Risaralda 2.956/2.954 (candidatos/elegibles). Seis contratos protegidos por señales se distribuyen 2, 1, 1 y 2, respectivamente; 60 procesos perderían todas sus referencias. No hubo cambios frente a los totales previos.
- La auditoría volvió a medir 20.193.280 bytes para la base. `pg_total_relation_size` reportó 9.969.664 bytes en contratos SECOP II, 90.112 en modificaciones, 253.952 en ejecución y 65.536 en procesos, con índices incluidos. Es una instantánea, no una diferencia antes/después por lote: no permite estimar crecimiento marginal. Sigue pendiente contrastar el consumo facturable con el panel de Neon.
- **Crecimiento aislado ya medido.** El ensayo PGlite del 28 de noviembre, documentado en [la auditoría de base de datos](docs/DATABASE.md#ensayo-aislado-de-expansión-secop-ii), midió +1.245.184 bytes para Caldas (1.545 contratos) y +2.473.984 para Quindío (3.062), 3.719.168 bytes en conjunto. PROGRESS registró el mismo incremento lógico de PostgreSQL durante esa expansión, de 14.761.984 a 18.481.152 bytes. Es evidencia de esas ventanas, no del crecimiento incremental de Risaralda ni del consumo facturable de Neon.
- La lectura actual confirma la cobertura completa de cuatro departamentos. PGlite midió el delta aislado de Risaralda: 2.260.992 bytes (2.15625 MiB) para 2.956 contratos, además de los deltas previos de Caldas y Quindío. Todavía no se consultó el panel de facturación de Neon; la tarea 10.2 permanece EN VALIDACIÓN hasta completar esa comparación.
- **Controles para publicar (9.5).** Proyectar tamaño por territorio y ventana con datos de la prueba aislada. Revisar consumo en Neon y pausar nuevas cargas antes del umbral operativo si el siguiente lote no cabe con margen. Mantener la política de retención separada del checkpoint y validar que el programador respete la fecha de corte.
- **Aplicación.** Empezar con simulaciones de solo lectura. Exigir un plan verificable de restauración y autorización para cualquier borrado real. Preferir lotes pequeños y medir el espacio reutilizable tras autovacuum. El tamaño lógico de PostgreSQL y el consumo reportado por Neon son métricas distintas.

## Rendimiento del portal

En cada iteración del portal, medir el trabajo de las rutas afectadas con caché fría y caliente cuando corresponda. Priorizar agregados reutilizables y acotados, evitar precargas costosas y comprobar que cobertura y evidencia sigan visibles. Antes del despliegue, revisar los recursos de Hobby documentados en docs/DEPLOYMENT.md.

La paginación con departamento exacto aprovecha el índice existente por departamento, fecha de firma e ID. El buscador y el CSV comparten el cursor. La navegación principal y la portada desactivan la precarga de destinos que consultan Neon.
