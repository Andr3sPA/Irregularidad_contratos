# Contratación Pública Colombia

Portal público para consultar contratos, estadísticas y señales de riesgo con evidencia verificable de SECOP II.

## Desarrollo local

Usa Node.js 22. La versión probada figura en .nvmrc.

```sh
npm ci
npm run dev
```

Abre http://localhost:3000. El portal muestra estados vacíos si no se configura `DATABASE_URL`. Usa una conexión Neon de solo lectura para probar las rutas públicas con datos.

## Calidad

```sh
npm run test
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright usa el build de producción. Las pruebas que necesitan datos del piloto requieren `DATABASE_URL` en `.env`. La comprobación de conexión es `npm run db:check`. Consulta [la configuración de entorno](docs/ENVIRONMENT.md), [el despliegue en Vercel](docs/DEPLOYMENT.md) y [el plan maestro](PLAN.md).

## Piloto SECOP II

Con Node 22, el comando siguiente valida un lote desde Datos Abiertos sin escribir en Neon.

```sh
npm run secop:pilot -- --limit 25
```

Para importar en la base configurada en .env, aplicar la migración versionada y confirmar la escritura explícitamente.

```sh
npm run db:migrate
npm run secop:pilot -- --limit 100 --apply
```

Cada ejecución consulta hasta 5.000 contratos del piloto, ordenados por fecha e ID en lotes de 100. Al repetir el mismo corte, PostgreSQL actualiza registros por clave oficial. Las escrituras de procesos y contratos de cada lote se confirman juntas. Si un lote falla, se puede repetir la corrida desde el inicio. Ejecutar una corrida a la vez mientras se incorpora el bloqueo de sincronización. La lectura pública está pendiente de conectarse al esquema.

El piloto equivalente de SECOP I conserva las filas de origen para conciliación. Para consultar sin escritura, ejecuta `npm run secop:i -- --limit 25`. Para cargar la ventana, aplica las migraciones y ejecuta `npm run secop:i -- --limit 5000 --apply`.

### Evidencia complementaria

`npm run secop:evidence -- --limit 100` consulta modificaciones y ejecución de hasta 100 contratos de SECOP II ya cargados en Neon. Con la migración aplicada, agrega `--apply` para guardarlas. La consulta solo lee las claves del piloto y omite texto libre, contactos y archivos. Los PAA y el índice de documentos se consultan como fuentes aparte.

### Medición local por territorio

`npm run db:storage:territory -- --department="Risaralda" --from=2026-01-12 --until=2026-01-19 --expected-rows=2956`

También puedes usar `npm run db:storage:territory -- --scope=valle` o `--scope=atlantico` para reutilizar la misma etiqueta y ventana que el inspector de SECOP II. La medición rechaza una respuesta vacía o con contratos fuera del alcance.

Para medir una ventana propuesta por el inspector, conserva `--scope` y agrega las dos fechas dentro del alcance registrado. Este ejemplo usa el recuento histórico del 12 de enero en Bogotá y detiene la medición si cambió.

```sh
npm run db:storage:territory -- --scope=bogota --from=2026-01-12 --until=2026-01-13 --expected-rows=1821
```

La medición usa PGlite en memoria y solo lee el origen. Conserva el conteo por defecto de Bogotá si no se indican opciones. No abre Neon, no usa `--apply` y no crea ni modifica datos locales persistentes.

## Buscador de contratos

La ruta `/contratos` consulta la muestra de SECOP II en Neon. Usa `DATABASE_URL`, filtros GET compartibles y páginas de 20 resultados. El filtro de proveedor usa su código SECOP. El nombre del proveedor y el detalle de contrato corresponden a la implementación de perfiles. La cobertura que se muestra corresponde al conjunto cargado, con fechas extremas verificadas en la base.

### Fichas y directorios

Los resultados abren una ficha de contrato. Los directorios de entidades y proveedores consultan el mismo piloto; sus perfiles muestran conteos del piloto y hasta 20 contratos por código SECOP. Las fichas incluyen el enlace al proceso oficial, una consulta al índice de documentos y hasta diez registros de cada tipo de evidencia disponible. La evidencia se cargó para una muestra de 100 contratos y cada avance se presenta según su fila de origen. Los perfiles de proveedores usan códigos SECOP y se omiten nombres y campos de identificación personal.

### Señales del piloto

`/riesgos` consulta los datos del piloto para aplicar las reglas iniciales de completitud y modificaciones generales repetidas. `/metodologia` publica sus fórmulas, umbrales, confianza, limitaciones y fuentes. Consulta [la metodología técnica](docs/RISK_METHODOLOGY.md).

### Estadísticas

`/estadisticas` muestra el corte real de la base, el número de contratos, la suma de valores reportados, barras por fecha y modalidad, el departamento de las entidades, las diez entidades con más contratos y los eventos y señales del piloto. Los totales corresponden a SECOP II. La fuente carece de moneda por fila y la suma conserva los valores de origen sin conversión.

El tablero incluye hasta diez vínculos con dos o más contratos, ordenados por recuento, y hasta diez proveedores presentes en más de una entidad. Cada proporción usa como denominador todos los contratos cargados de esa entidad, incluidos los que no tienen código de proveedor. Consulta los perfiles mediante enlaces por código SECOP.

## Sincronización reanudable

Con `--apply`, el CLI de SECOP II guarda el último cursor en Neon. El límite se aplica al acumulado de la corrida y `--batches` acota los lotes de cada ejecución (1–50).

```sh
npm run db:migrate
npm run secop:pilot -- --limit 5000 --apply --batches 5
```

Repite el comando hasta completar el límite. Sin `--apply`, se obtiene una vista previa desde el inicio sin modificar el checkpoint. Para conciliar cambios de origen, `--restart --apply` reinicia solo el cursor y los contadores. Las filas existentes se actualizan por su ID oficial. Un registro ausente en una relectura se conserva hasta disponer de evidencia de cancelación o retiro.

El workflow de GitHub usa el mismo CLI y tiene una ejecución diaria programada. El preflight falla claramente si falta o está en blanco el secreto `DATABASE_URL`; en ese caso no instala dependencias ni ejecuta la sincronización, y el job no aparece como exitoso. La ejecución manual o programada con escritura sigue pendiente de validación. Un job `sync` completado indica que el CLI terminó sin error, no necesariamente que hubiera filas nuevas; revisa su resumen. La opción `--cycle` reinicia la relectura solo cuando el cursor ya llegó al límite o se agotó la consulta. Ante HTTP 429 el cliente conserva tres intentos y acota `Retry-After` a 5 segundos para evitar una pausa excesiva. Antes de escribir, el CLI mide el tamaño PostgreSQL y pausa la ingesta a partir de 800.000.000 bytes. Consulta [cuotas y operación](docs/DEPLOYMENT.md#workflow-del-piloto).

### Vista previa por territorio

Los alcances de SECOP II son `antioquia` (enero de 2026) y `caldas`, `quindio`, `risaralda`, `bogota`, `valle`, `atlantico`, `cundinamarca` y `santander` (12–18 de enero de 2026). Los cinco últimos se habilitan para evaluación de solo lectura. Sin `--scope` se usa el alcance de Antioquia.

```sh
npm run secop:pilot -- --scope=caldas --limit=105 --batches=2
npm run secop:pilot -- --scope=quindio --limit=105 --batches=2
npm run secop:pilot -- --scope=valle --limit=25 --batches=1
npm run secop:pilot -- --scope=atlantico --limit=25 --batches=1
```

Para comparar los candidatos de solo lectura en la misma semana con una consulta, ejecuta `npm run secop:inspect -- --candidates`. Si falta una etiqueta en la respuesta, el inspector muestra «sin coincidencias». Para guardar evidencia, usa `npm run --silent secop:inspect -- --candidates --json`. El JSON incluye el dataset, la hora UTC, las fechas de firma y los recuentos por alcance. Un valor `null` indica que el origen no devolvió ese departamento.

El flujo manual **Informe regional SECOP II** de GitHub Actions conserva el mismo JSON en el resumen de la corrida, junto con el commit ejecutado, y lo publica como archivo descargable durante 14 días. La consulta usa la fuente pública y no requiere secretos.

El mismo JSON queda en la anotación «Informe regional SECOP II». Desde la raíz del repositorio, sustituye `ID_CORRIDA` por el número de la ejecución para recuperarlo por API.

```sh
job_id=$(gh run view ID_CORRIDA --json jobs --jq '.jobs[] | select(.name == "report") | .databaseId')
gh api "repos/{owner}/{repo}/check-runs/$job_id/annotations" --jq '.[] | select(.title == "Informe regional SECOP II") | .message'
```

El flujo admite `medir=atlantico` o `medir=santander` para verificar IDs y medir la semana en PGlite. Solo mide si el volumen observado cabe en el tope del piloto. Las métricas quedan en la anotación «Medición regional SECOP II». Activa `procesos=true` para incluir los procesos vinculados. Desde la CLI de almacenamiento, la opción equivalente es `--with-processes`. Activa `evidencia=true` (CLI: `--with-evidence`) para medir las modificaciones y la ejecución de hasta los primeros 100 contratos de la ventana, ordenados por firma e ID.

Para planificar ventanas de hasta 5.000 filas por sede, ejecuta `npm run secop:inspect -- --scope=bogota --plan-windows`. El inspector señala los días que requieren un corte más fino. [Detalles de la consulta](docs/DATA_SOURCES.md).

Estos comandos solo leen Datos.gov.co. Durante la validación territorial, reservar `--apply` para una base aislada con las migraciones aplicadas. La cobertura publicada se verifica por separado después de cargar cada ventana.
