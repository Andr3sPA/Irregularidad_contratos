# Diseño preliminar de PostgreSQL

| Entidad propuesta | Claves, relaciones y momento |
|---|---|
| data_sources | Identificador estable de plataforma/dataset, editor, licencia, URL y versión de mapeo. Fase 2. |
| government_entities, suppliers | PK interna opaca, identidad con espacio de nombres y clave oficial cuando exista. Resolver coincidencia exacta con evidencia; ambiguos quedan sin fusionar. Fase 2. |
| procurement_processes | Fuente + clave de proceso, FK entidad, modalidad, estado y eventos de publicación. Procesos y adjudicaciones pueden producir múltiples filas de origen. Validar cardinalidad antes de consolidar. Fase 2. |
| contracts | Fuente + clave oficial validada, FK proceso/entidad/proveedor cuando resueltos, referencia, objeto, fechas, modalidad, estado, clasificación, municipio y tipo de ubicación. Fase 2. |
| contract_modifications, contract_documents | FK contrato, llave del evento/documento de origen, tipo, fecha y URL. Una adición es subtipo de modificación; tabla propia solo si requiere atributos o relación distinta. Fase 2 según cobertura. |
| sync_jobs, sync_checkpoints | Alcance, ventana, cursor, métricas, resultado y errores resumidos. Logs detallados solo si se necesitan y con retención acotada. Fase 2/7. |
| risk_rules, risk_findings, risk_evidence | Regla + versión, hallazgo por sujeto/cohorte/corte, entradas mínimas, fuente y cálculo. Fase 4. |
| users, accounts, sessions, bookmarks, watchlists, saved_searches | Esquema definitivo según autenticación y estrategia de sesión. FK usuario y contrato cuando aplique; favoritos únicos por usuario y contrato. Fase 6. |

Registrar clave de fila de origen, URL, fecha de fuente y de captura, hash de campos normalizados y versión del adaptador. Conservar versiones solo de campos relevantes que cambien y evidencia mínima, con retención por medir. Evitar payloads completos, documentos replicados, contactos privados y datos bancarios.

Importes preliminares `numeric(22,4)` con moneda explícita y aritmética decimal/SQL. Ajustar precisión tras perfilado. NULL conserva ausencia, 0 requiere valor explícito. Separar valor publicado, inicial, actualizado y derivados. Usar date en fechas civiles y timestamptz en instantes de zona conocida. No sumar monedas diferentes.

Índices iniciales sobre claves externas, FKs consultadas, fecha y orden estable, columnas territoriales y GIN para búsqueda textual en español cuando EXPLAIN lo justifique. Distinguir sede de entidad, proveedor y ejecución. Usar DIVIPOLA con versión, conservar grafía original y poner un estado explícito para ubicaciones ambiguas. Clasificar mediante UNSPSC cuando exista; no inferir actividad del proveedor por nombre.

SECOP II usa id_contrato como candidato, mientras SECOP I requiere comprobar la granularidad de uid, adjudicación y constancia. Referencias humanas pueden repetirse. SECOP Integrado sirve para contraste. Mantener identidad interna y enlaces probados; una coincidencia de texto nunca basta para una fusión.

## Migración inicial aplicada

`drizzle/0000_workable_tinkerer.sql` crea `secop_ii_contracts` y `secop_ii_processes`. La clave primaria es el identificador oficial de la fuente, la relación a proceso es opcional y el índice del piloto sigue departamento, firma e ID. Se conserva el decimal originario y las fechas de calendario sin conversión de zona. La importación usa campos permitidos, sin documentos personales ni datos bancarios. El alcance persistido de validación fue 100 contratos, con 3 procesos vinculados y 100 enlaces oficiales.

La migración `0002_chubby_solo.sql` incorpora `secop_ii_modifications` (ID oficial de evento) y `secop_ii_execution_rows` (ID físico de fila en Socrata). Ambas tienen clave foránea a contratos de SECOP II e índice por contrato. Guardan campos estructurados, con procedencia por conjunto y tipo y fechas de origen. La ejecución conserva el valor de progreso de cada fila en decimal. El piloto dejó 104 modificaciones y 704 filas de ejecución. Los índices de documentos y PAA se mantienen como fuentes de consulta.

La migración `0003_safe_husk.sql` añade el checkpoint de SECOP II para la ventana del piloto. El cursor conserva firma e identificador, los contadores son acumulados y la revisión aumenta por lote. PostgreSQL solo permite avanzar desde la revisión leída y confirma el cursor y las escrituras en la misma transacción. Si otra ejecución ya avanzó, la segunda transacción falla y puede reanudar con el cursor confirmado.

### Auditoría de almacenamiento y retención

Ejecutar `npm run db:storage` para consultar tamaño lógico, peso de índices, filas estimadas por tabla y conteos exactos del detalle SECOP II por territorio y mes. Es de solo lectura y usa la conexión existente. Comparar su resultado con el panel de Neon. La métrica de PostgreSQL incluye el tamaño lógico de la base y el proveedor aplica su propia contabilidad.

Para conservar una línea base antes de una carga y compararla después, usa `npm run --silent db:storage -- --json`. La salida contiene `bytes_logicos`, `presupuesto_operativo`, `tablas` y `cobertura`. El presupuesto indica si el tamaño medido admite otro lote según el mismo límite y la misma reserva que usa la ingesta SECOP II. Los bytes y los recuentos se devuelven como cadenas decimales para conservar la precisión.

Línea base del 27 de noviembre de 2026. PostgreSQL reportó 14.761.984 bytes. La tabla de contratos SECOP II ocupó 4.661.248 bytes, incluidos 696.320 bytes de índices, y el conteo exacto devolvió 5.000 contratos de Antioquia firmados en enero de 2026.

El retiro futuro de detalle debe tratar primero las referencias en modificaciones y ejecución y eliminar un proceso solo si ya no lo referencia ningún contrato. Cualquier resumen conservado llevará fuente y cobertura. PostgreSQL reutiliza espacio liberado mediante VACUUM ordinario y normalmente no reduce de inmediato el tamaño del archivo. No programar VACUUM FULL durante el servicio. [Documentación de PostgreSQL](https://www.postgresql.org/docs/current/routine-vacuuming.html)

### Simulación de un corte de retención

```sh
npm run db:retention:preview -- --before=2026-02-01
npm run db:retention:preview -- --before=2026-02-01 --department=Risaralda
```

El corte se interpreta como medianoche del día indicado y solo considera firmas estrictamente anteriores. La simulación muestra el universo actual, los candidatos por fecha y los contratos restantes por sede si se preservan todas las coincidencias de las reglas actuales. Un contrato con varias señales cuenta una sola vez como protegido. Las modificaciones y filas de ejecución del reporte corresponden a los contratos elegibles. Los procesos compartidos con cualquier contrato que permanezca quedan fuera del recuento de retiro. Se consulta SECOP II con la conexión existente y solo se devuelven agregados.

`--department` limita los contratos candidatos y el informe al nombre exacto de la sede en SECOP II. Si la etiqueta no aparece en la base, el informe queda vacío. La comprobación de procesos conserva las referencias de todos los departamentos.

Para guardar o comparar resultados, `npm run --silent db:retention:preview -- --before=2026-02-01 --department=Risaralda --json` devuelve un objeto JSON con el corte, el departamento, la cobertura y el recuento de procesos. Si el alcance es nacional, `departamento` vale `null`. Los recuentos se conservan como cadenas decimales.

El corte de ejemplo abarca el piloto de enero completo. El 28 de noviembre de 2026, de 5.000 candidatos, dos quedaron protegidos por modificaciones generales repetidas y 4.998 resultaron elegibles en la simulación. Para SECOP II, la conservación por señales es una propuesta inicial y requiere revisión junto con la cobertura pública, el respaldo y otras excepciones. El reporte no estima bytes liberados.

### Ensayo aislado de expansión SECOP II

Fecha del ensayo: 28 de noviembre de 2026. Se aplicaron las cuatro migraciones en PostgreSQL embebido (PGlite) y se ejecutó la ingesta del proyecto con sus consultas SQL y transacciones contra esa instancia en memoria. El adaptador de prueba reenviaba las operaciones del cliente Neon HTTP a esa instancia. Las lecturas contractuales y los conteos de conciliación vinieron del endpoint oficial de SECOP II. No se modificó la base Neon.

| Alcance de firma (12–18 de enero de 2026) | Filas de origen | IDs únicos cargados | Filas descartadas | Aumento lógico local |
| --- | ---: | ---: | ---: | ---: |
| Caldas | 1.545 | 1.545 | 0 | 1.245.184 bytes |
| Quindío | 3.062 | 3.062 | 0 | 2.473.984 bytes |
| Risaralda | 2.956 | 2.956 | 0 | 2.260.992 bytes |

La base partió de 7.471.631 bytes. La tabla de contratos al final ocupó 3.727.360 bytes, incluidos 606.208 de índices. Los deltas de base por cada lote suman 3.719.168 bytes y sirven de referencia local, sujetos a verificación con la contabilidad real de Neon antes de publicar.

Por alcance se interrumpió después de 100 filas, se reanudó hasta agotar la ventana y se volvió a ejecutar con cero lotes escritos. La fila de control del checkpoint de Antioquia conservó sus valores íntegros. Todos los enlaces cargados pasaron la validación de origen y ruta oficial. Una petición HTTP directa a una ficha de cada departamento devolvió 403, por lo que la apertura de expedientes desde el navegador queda pendiente de comprobar.

La expansión pública sigue condicionada a que el portal muestre la cobertura real por departamento y fechas. Caldas y Quindío aportan solo la ventana ensayada, mientras el piloto antioqueño cubre una parte de enero. Las comparaciones requieren periodos equivalentes.

### Medición local de los contratos de Bogotá

El 7 de diciembre de 2026, `npm run db:storage:bogota` consultó el conjunto público SECOP II `jbjy-vk9h` para «Distrito Capital de Bogotá», del 12 al 19 de enero de 2026 (fin excluido). El conteo agregado y la descarga de detalle coincidieron en 33.925 filas; los 33.925 IDs fueron únicos y todos se insertaron. La herramienta descargó solo los campos del esquema importado, sin usar token Socrata ni credenciales de Neon.

La herramienta creó una instancia PGlite en memoria, aplicó las cuatro migraciones del proyecto y reutilizó el mapeo del importador. Cada contrato se insertó en lotes de 100, en orden por fecha e ID. `pg_database_size` pasó de 7.939.003 a 37.381.051 bytes: delta exacto de 29.442.048 bytes (28,078125 MiB). La relación `secop_ii_contracts` pasó de 24.576 a 29.466.624 bytes, con el mismo delta. Después de la carga reportó 24.698.880 bytes de heap, 4.734.976 de índices y 8.192 de TOAST. Una segunda ejecución produjo los mismos conteos y bytes.

La medición incluye las filas contractuales, el índice de cursor y los campos almacenados por el esquema actual; `processId` queda nulo. No carga procesos relacionados, modificaciones, ejecución ni checkpoint, por lo que no representa la huella de una sincronización completa. Es tamaño lógico local de PostgreSQL, no consumo facturable de Neon ni garantía de producción. PGlite se cerró al terminar y no se persistió la descarga. El script falla si el recuento de origen ya no coincide con los 33.925 IDs verificados, si se alcanza el límite de 50.000, si hay IDs repetidos o si la descarga y el conteo difieren.

### Medición local de los contratos de Risaralda

El 7 de diciembre de 2026, `npm run db:storage:territory -- --department="Risaralda" --from=2026-01-12 --until=2026-01-19 --expected-rows=2956` consultó el conjunto público SECOP II `jbjy-vk9h` y confirmó 2.956 filas de origen y 2.956 IDs únicos. Los 2.956 contratos se cargaron en PGlite en memoria con las migraciones actuales. `pg_database_size` pasó de 7.939.003 a 10.199.995 bytes: delta exacto de 2.260.992 bytes (2.15625 MiB).

La relación `secop_ii_contracts` pasó de 24.576 a 2.285.568 bytes: 2.260.992 bytes de aumento. Después de la carga, la relación reportó 1.875.968 bytes de heap, 376.832 bytes de índices y 8.192 bytes de TOAST. El conteo de `sourceRows`, `uniqueContractIds` y `loadedRows` coincidió en 2.956.

Esta medición cubre solo contratos SECOP II y sus índices. No carga procesos, modificaciones, ejecución ni checkpoint, no persiste PGlite y no consulta ni escribe en Neon. Es tamaño lógico local, no almacenamiento facturable ni garantía del consumo incremental de una carga completa. Completa el hueco aislado de crecimiento por lote de Risaralda, pero no sustituye la comparación con el panel de consumo o facturación de Neon.

### Relecturas del importador SECOP II

Los conflictos por ID actualizan contratos y procesos solo cuando cambia algún campo importado. PostgreSQL compara los valores persistidos con los entrantes mediante IS DISTINCT FROM, incluyendo transiciones a o desde nulo. El checkpoint sigue avanzando en la misma transacción aunque el lote sea idéntico. Sus contadores describen filas leídas y vínculos encontrados. La optimización evita crear versiones de filas idénticas durante ciclos de sincronización.

El importador de evidencia aplica la misma comparación a modificaciones y filas de ejecución. Al repetir una tanda sin cambios, conserva las filas y sus versiones físicas, reduciendo escrituras y trabajo de PostgreSQL en Neon.

### Protección contra reingesta de ventanas retiradas

La política de escritura de SECOP II consulta el corte explícito de `src/services/ingestion/secop-retention.ts` antes de abrir PostgreSQL o modificar checkpoints. El corte permanece desactivado hasta aprobar la retención. Si se activa, cualquier ventana cuyo inicio sea anterior al corte se bloquea íntegramente, incluso cuando se pide reiniciar o empezar un nuevo ciclo. Una ventana que cruza el corte requiere un alcance nuevo, con inicio igual o posterior al corte y su propio checkpoint, para publicar solo la parte vigente. El programador deberá apuntar a ese nuevo alcance en la misma entrega.

La vista previa continúa disponible para auditar datos de origen. Activar el control solo protege escrituras futuras del importador SECOP II y deja los datos existentes para el procedimiento de retención aprobado.

El importador de evidencia también aplica el corte al escribir con `--apply`. Si se solicita un alcance con inicio anterior al corte, rechaza el lote antes de conectarse. Sin `--scope`, solo carga evidencia para contratos con firma a partir del corte y valida `--after` sobre ese mismo conjunto. Las vistas previas conservan acceso de lectura a las ventanas anteriores.

Antes de aplicar un retiro futuro, pausar la sincronización y comprobar que no queden ejecuciones con la versión anterior del importador. Reanudar desde el nuevo alcance una vez validada la cobertura.

### Ensayo de retiro y restauración

El 28 de noviembre de 2026 se aplicaron las migraciones en PGlite y se prepararon cuatro contratos de prueba con referencias compartidas, evidencia protegida y una firma exactamente en el corte. Se guardó un respaldo de la base aislada antes de modificarla.

1. Se comprobó que PostgreSQL rechaza retirar un contrato con referencias activas.
2. Dos lotes de un contrato retiraron primero las filas dependientes y después el contrato. Retiraron únicamente un proceso que perdió todas sus referencias. Se conservaron el proceso compartido y el proceso ajeno al lote.
3. Se excluyeron por identificador los contratos protegidos, incluida la evidencia de tres modificaciones repetidas. El contrato con firma en el día del corte permaneció disponible. Se conservaron el checkpoint y los datos de SECOP I.
4. La repetición de la limpieza retiró cero filas. Al abrir el respaldo en una segunda instancia, las seis tablas coincidieron fila por fila con el estado original.

Antes de aplicar una política en Neon, validar el respaldo restaurable en una instancia aislada de ese proveedor, conciliar los candidatos con la vista previa y acordar los registros y la evidencia que se deben preservar. El ensayo local usó datos sintéticos y no verifica la restauración desde el historial de Neon ni el ahorro de espacio en su panel.

### Evidencia para los nuevos territorios

El importador de evidencia acepta `--scope=caldas`, `--scope=quindio`, `--scope=risaralda`, `--scope=bogota`, `--scope=valle` y `--scope=atlantico` para seleccionar contratos ya almacenados en la ventana del 12 al 18 de enero de 2026. Los tres últimos alcances son de solo lectura y rechazan `--apply`. Las muestras se ordenan por fecha de firma e identificador. Sin --scope conserva la selección previa. La escritura requiere --apply y comprueba el espacio disponible antes de guardar.

Para cada bloque de diez contratos, las consultas a modificaciones y ejecución se esperan en paralelo. Se conserva el mismo número de solicitudes y los bloques siguen siendo secuenciales para no aumentar la concurrencia total de la importación.

En la primera carga se consultaron 25 contratos por departamento. Caldas aportó 21 modificaciones y cero filas de ejecución para esa muestra. Quindío aportó 34 modificaciones y 40 filas de ejecución. La ausencia de filas en la muestra local no permite concluir que falte evidencia en el expediente oficial.

En Risaralda, los primeros 25 contratos de la ventana aportaron 12 modificaciones asociadas a ocho contratos y cero filas de ejecución en la consulta. Se comprobó una ficha pública con modificaciones después de escribir en Neon.

Para ampliar la muestra, guardar el valor `nextAfter` de una ejecución exitosa y pasarlo como `--after` en la siguiente ejecución con el mismo alcance. El cursor usa fecha de firma e ID como desempate. Un ID de otro alcance se rechaza. Un valor nulo indica que no había más contratos al consultar ese alcance. Se puede validar cada tanda sin `--apply` antes de escribir y continuar solo tras la ejecución exitosa.

La segunda tanda de Risaralda revisó los contratos 26 a 50 en ese orden. Se conciliaron 12 modificaciones en cada tanda, para un total de 24 modificaciones en 14 contratos. El último cursor confirmado es `CO1.PCCNTR.8833497`.

### Medición aislada de Atlántico y Santander

Las dos corridas del 11 de diciembre de 2026 (hora de Colombia) usaron el commit `75ecf87`, el dataset `jbjy-vk9h` y la ventana de firma del 12 al 19 de enero de 2026 con fin excluido. Ambas cargaron en PGlite tantas filas como informó el origen y verificaron que todos los IDs eran únicos.

| Sede de la entidad | Filas de origen | IDs únicos | Aumento de tamaño en PGlite | Corrida |
| --- | ---: | ---: | ---: | --- |
| Atlántico | 4.437 | 4.437 | 3.678.208 bytes | [48933294742](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/48933294742) |
| Santander | 4.631 | 4.631 | 4.071.424 bytes | [48933309175](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/48933309175) |

Cada medición comenzó con 7.955.387 bytes y se ejecutó en una base independiente en memoria. Los deltas corresponden a contratos SECOP II y sus índices. Los procesos, la evidencia y los checkpoints quedan fuera del ensayo. El costo y el espacio disponible en Neon requieren una comprobación independiente.

### Medición aislada de Cundinamarca por ventanas

El 1 de enero de 2027, el inspector consultó el dataset `jbjy-vk9h` para las firmas del 12 al 19 de enero de 2026 (fin excluido). El agregado semanal contó 5.746 filas para Cundinamarca. El desglose diario propuso dos ventanas bajo el límite de 5.000 filas:

| Ventana (fin excluido) | Filas de origen | IDs únicos | Delta PGlite |
| --- | ---: | ---: | ---: |
| 12–16 de enero | 3.617 | 3.617 | 3.055.616 bytes |
| 16–19 de enero | 2.129 | 2.129 | 1.818.624 bytes |

Las verificaciones de IDs no encontraron repetidos ni filas duplicadas en ninguna ventana. Cada ensayo de almacenamiento partió de 7.955.387 bytes en una base PGlite independiente y cargó tantas filas como devolvió el origen. La suma aritmética de los deltas es 4.874.240 bytes; no es una medición acumulada de ambas ventanas en una sola base. Se midieron contratos e índices, con `processId` nulo; procesos, modificaciones, ejecución y checkpoint quedan fuera. No se conectó a Neon ni se escribieron datos persistentes. Los bytes locales no representan consumo facturable ni garantizan el tamaño de producción.

El inspector no avanzó un checkpoint: estas lecturas por ventana no tienen cursor de ingesta ni `nextAfter`. Cundinamarca sigue siendo un alcance de solo lectura hasta contrastar almacenamiento y cómputo facturables de Neon.

### Medición aislada de Norte de Santander

El 1 de enero de 2027, el inspector consultó el dataset `jbjy-vk9h` para la sede exacta `Norte de Santander` y las firmas del 12 al 19 de enero de 2026 (fin excluido). El agregado contó 3.870 filas, por debajo del límite inicial de 5.000.

| Día de firma | Filas de origen |
| --- | ---: |
| 12 de enero | 233 |
| 13 de enero | 561 |
| 14 de enero | 563 |
| 15 de enero | 654 |
| 16 de enero | 819 |
| 17 de enero | 735 |
| 18 de enero | 305 |

La verificación de IDs para toda la ventana devolvió 3.870 filas, 3.870 IDs únicos y cero IDs repetidos o filas duplicadas. El ensayo local cargó esas 3.870 filas en PGlite en memoria: `pg_database_size` pasó de 7.955.387 a 11.453.371 bytes, un delta de 3.497.984 bytes. La relación de contratos y sus índices tuvo el mismo delta. `processId` quedó nulo; el ensayo excluye procesos, modificaciones, ejecución y checkpoint. Es tamaño lógico local, no almacenamiento facturable de Neon ni garantía de producción.

No se usó `--apply`, no se conectó a Neon ni se escribieron datos persistentes. No se avanzó cursor ni checkpoint; estas consultas no usan `nextAfter`. Norte de Santander sigue siendo un alcance de solo lectura hasta contrastar el consumo facturable y las relaciones complementarias.

### Evaluaciones aisladas de Bolívar, Boyacá, Meta y Magdalena

El 1 de enero de 2027 se consultó públicamente el dataset SECOP II `jbjy-vk9h` para las sedes exactas y la ventana común de firmas `fecha_de_firma >= 2026-01-12T00:00:00` y `< 2026-01-19T00:00:00` (fin excluido). Cada territorio quedó bajo el límite inicial de 5.000 filas.

| Departamento | Filas de origen | Filas por día (12–18 de enero) | IDs únicos | IDs repetidos / filas duplicadas | PGlite antes → después | Delta de contratos e índices |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| Bolívar | 3.195 | 94, 726, 786, 532, 624, 431, 2 | 3.195 | 0 / 0 | 7.955.387 → 10.716.091 bytes | 2.760.704 bytes |
| Boyacá | 2.647 | 87, 495, 525, 533, 796, 196, 15 | 2.647 | 0 / 0 | 7.955.387 → 10.109.883 bytes | 2.154.496 bytes |
| Meta | 2.058 | 23, 355, 428, 441, 468, 285, 58 | 2.058 | 0 / 0 | 7.955.387 → 9.667.515 bytes | 1.712.128 bytes |
| Magdalena | 2.036 | 92, 375, 536, 235, 448, 218, 132 | 2.036 | 0 / 0 | 7.955.387 → 9.667.515 bytes | 1.712.128 bytes |

Cada medición se ejecutó en una base PGlite independiente en memoria y reconcilió todas las filas e IDs cargados. Los deltas no son una carga acumulada de los cuatro territorios. Solo incluyen contratos e índices, con `processId` nulo; excluyen procesos, modificaciones, ejecución y checkpoint. Son bytes lógicos locales, no almacenamiento facturable de Neon ni garantía del tamaño de producción.

Las lecturas usaron el endpoint público sin credenciales. No se usó `.env` ni `--apply`, no hubo conexión o escritura a Neon ni a otro sistema, y no se avanzó cursor o checkpoint. No se observó throttling ni se ejecutaron Actions o despliegues. En el agregado semanal siguiente, Huila contó 1.846 filas y se seleccionó para validación; véase la medición detallada más abajo.

### Medición aislada de Huila

El 1 de enero de 2027, una consulta pública al dataset SECOP II `jbjy-vk9h` verificó la sede exacta `Huila` con `fecha_de_firma >= 2026-01-12T00:00:00` y `< 2026-01-19T00:00:00` (fin excluido). El agregado contó 1.846 filas, por debajo del límite inicial de 5.000.

| Día de firma | Filas de origen |
| --- | ---: |
| 12 de enero | 55 |
| 13 de enero | 301 |
| 14 de enero | 357 |
| 15 de enero | 315 |
| 16 de enero | 536 |
| 17 de enero | 261 |
| 18 de enero | 21 |

La consulta de IDs devolvió 1.846 filas, 1.846 IDs únicos y cero IDs repetidos o filas duplicadas. La medición local cargó y reconcilió los 1.846 contratos en una base PGlite independiente en memoria: `pg_database_size` pasó de 7.955.387 a 9.593.787 bytes, un delta de 1.638.400 bytes. La relación de contratos y sus índices tuvo el mismo delta. `processId` quedó nulo; se excluyen procesos, modificaciones, ejecución y checkpoint. Es tamaño lógico local, no almacenamiento facturable de Neon ni garantía del tamaño de producción.

Las solicitudes fueron públicas y sin credenciales; no se observó throttling. No se usó `.env` ni `--apply`, no se conectó a Neon ni a otro sistema y no se escribieron datos externos. No se avanzó cursor ni checkpoint. Huila queda evaluado para esta ventana; el agregado público posterior identifica a Cesar (1.191 filas) como próximo candidato, pendiente de validación detallada.

### Evaluaciones aisladas de Cauca, Casanare y Nariño

El 1 de enero de 2027 se consultó públicamente SECOP II `jbjy-vk9h` para las sedes exactas y firmas desde `2026-01-12T00:00:00` (incluido) hasta `2026-01-19T00:00:00` (excluido). Cada territorio quedó por debajo del límite inicial de 5.000 filas.

| Departamento | Filas de origen | Filas por día (12–18 de enero) | IDs únicos | IDs repetidos / filas duplicadas | PGlite antes → después | Delta de contratos e índices |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| Cauca | 1.715 | 43, 344, 200, 276, 338, 328, 186 | 1.715 | 0 / 0 | 7.955.387 → 9.528.251 bytes | 1.572.864 bytes |
| Casanare | 1.602 | 11, 184, 302, 375, 407, 307, 16 | 1.602 | 0 / 0 | 7.955.387 → 9.446.331 bytes | 1.490.944 bytes |
| Nariño | 1.420 | 65, 226, 379, 323, 263, 94, 70 | 1.420 | 0 / 0 | 7.955.387 → 9.356.219 bytes | 1.400.832 bytes |

Cada corrida se ejecutó en una base PGlite independiente en memoria y reconcilió todas las filas e IDs. Los deltas no son acumulativos. Solo incluyen contratos e índices, con `processId` nulo; excluyen procesos, modificaciones, ejecución y checkpoint. Son bytes lógicos locales, no almacenamiento facturable de Neon ni garantía del tamaño de producción.

Las lecturas fueron públicas y sin credenciales. No se usó `.env` ni `--apply`, no hubo conexión o escritura externa ni se avanzó cursor o checkpoint; no se observó throttling ni se ejecutaron Actions o despliegues. El agregado más reciente identifica a Cesar (1.191 filas) como siguiente departamento bajo el límite; sus filas diarias, IDs y almacenamiento siguen pendientes de validación.

### Medición aislada de Tolima

El 1 de enero de 2027, una consulta pública al dataset `jbjy-vk9h` contó las filas de la sede exacta `Tolima` con `fecha_de_firma >= 2026-01-12T00:00:00` y `< 2026-01-19T00:00:00`. Entre los departamentos no medidos excluidos de la evaluación, Tolima tuvo el mayor agregado que queda bajo el límite inicial de 5.000: 3.793 filas.

| Día de firma | Filas de origen |
| --- | ---: |
| 12 de enero | 143 |
| 13 de enero | 635 |
| 14 de enero | 754 |
| 15 de enero | 744 |
| 16 de enero | 794 |
| 17 de enero | 566 |
| 18 de enero | 157 |

La verificación de IDs devolvió 3.793 filas, 3.793 IDs únicos y cero IDs repetidos o filas duplicadas. El ensayo local en PGlite en memoria cargó las 3.793 filas: `pg_database_size` pasó de 7.955.387 a 11.207.611 bytes, un delta de 3.252.224 bytes. La relación de contratos y sus índices tuvo el mismo delta. `processId` quedó nulo; la medición excluye procesos, modificaciones, ejecución y checkpoint. Estos bytes lógicos locales no representan almacenamiento facturable de Neon ni garantizan el tamaño de producción.

Se usaron consultas públicas sin credenciales y no se observó throttling. No se usó `--apply`, no se conectó a Neon ni se escribieron datos persistentes. No se avanzó cursor ni checkpoint; estas consultas no usan `nextAfter`. Tolima permanece como alcance de solo lectura hasta contrastar el consumo facturable y las relaciones complementarias.

#### Procesos vinculados de Atlántico

El 12 de diciembre de 2026, la medición en `6150548` volvió a conciliar los 4.437 contratos de la misma ventana. La regla de vinculación del importador encontró 4 contratos con un proceso inequívoco de la misma entidad y 4 IDs únicos de proceso. Los contratos y sus índices crecieron 3.678.208 bytes, igual que en el ensayo anterior. La tabla de procesos y sus índices añadieron 16.384 bytes, para un delta total de 3.694.592 bytes en PGlite. El ensayo excluye las modificaciones, la ejecución y los checkpoints. [Corrida y anotación de medición](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/48934964086)

#### Evidencia y checkpoint de Atlántico

El 12 de diciembre de 2026, el ensayo en `2fce5cb` cargó 4.437 contratos únicos, 4 procesos vinculados y evidencia de los primeros 100 contratos por firma e ID. El delta total en PGlite fue de 3.727.360 bytes. La tabla de modificaciones y sus índices añadieron 24.576 bytes para 33 filas. La consulta de ejecución devolvió cero filas en esa muestra. [Corrida y métricas](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/48983817878)

Un ensayo independiente con las migraciones y las funciones `getCheckpoint` y `advanceCheckpoint` simuló 45 lotes para 4.437 contratos y el cierre por agotamiento. El cursor con revisión obsoleta fue rechazado. La tabla y sus índices pasaron de 16.384 a 32.768 bytes. El checkpoint usó IDs sintéticos y una base PGlite distinta de la corrida de evidencia.

### Comprobación rápida del margen operativo

Ejecuta `npm run --silent db:storage -- --budget-only` para obtener el tamaño lógico, los bytes hasta el límite operativo y si cabe la reserva del siguiente lote. Hace una sola consulta a PostgreSQL. La auditoría completa sigue disponible para revisar tamaños por tabla y cobertura.

Para Atlántico, la suma de ambos deltas aislados (contratos, procesos y la muestra de evidencia más el ensayo separado del checkpoint) es 3.743.744 bytes. Con la reserva operativa de 1.000.000 bytes, esa referencia requiere más de 4.743.744 bytes de margen bajo el límite actual. El indicador `admite_lote` comprueba solo la reserva de un lote. El consumo facturable, el cómputo disponible y la evidencia fuera de la muestra requieren comprobaciones adicionales.

El workflow «Sincronización del piloto SECOP II» ofrece el modo manual `auditar-atlantico`. Usa el secreto existente `DATABASE_URL` para hacer la comprobación rápida de solo lectura y registra únicamente «suficiente» o «insuficiente» para la referencia anterior y la reserva vigente. La ejecución programada conserva el modo de sincronización.

La corrida sobre `360e613` devolvió «suficiente». Confirmó que el margen lógico superaba 4.743.744 bytes en el momento de la consulta. GitHub Actions marcó el paso de sincronización como omitido. Queda pendiente verificar el uso facturable de almacenamiento y cómputo del periodo en Neon antes de decidir la carga. [Auditoría de solo lectura](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/48989552055)

### Registro del margen facturable de Neon

Usa **Usage** de Neon para tomar el uso y los límites aplicables al proyecto y al periodo vigente. Indica reservas explícitas para la carga prevista. El almacenamiento se introduce en GB decimales y el cómputo en CU-horas. Si el panel agrupa varios proyectos, mantén el uso y su límite en el mismo ámbito.

Ejemplo con cifras simuladas:

```sh
node scripts/check-neon-quota.mjs --desde=2026-12-01 --hasta=2027-01-01 \
  --almacenamiento-usado-gb=0.1 --almacenamiento-limite-gb=0.5 --almacenamiento-reserva-gb=0.005 \
  --computo-usado-cu-h=10 --computo-limite-cu-h=100 --computo-reserva-cu-h=1
```

El comando trabaja localmente, sin claves ni llamadas de red. Devuelve JSON con el periodo (fin excluido), los valores introducidos y si caben ambas reservas. Sale con código 2 cuando alguna reserva supera el margen y con código 1 si la entrada es inválida. Guarda el resultado junto a la fecha de consulta del panel. Esto complementa la auditoría del tamaño lógico de PostgreSQL.

### Comparación de planes de cobertura territorial

El flujo manual del piloto ofrece `modo=medir-cobertura`. Compara la agregación por departamento y día con `COUNT(DISTINCT signed_at::date)` mediante `EXPLAIN (ANALYZE, BUFFERS)`. Ejecuta las variantes en orden A, B, B, A, en una transacción de solo lectura con cinco segundos de límite por sentencia. El resumen expone métricas agregadas y omite los planes completos y las filas. Los bloques leídos son lecturas de PostgreSQL fuera de su caché compartida. El tiempo medido corresponde al servidor, sin la latencia de red.

El 13 de diciembre de 2026, la corrida en `30accdd` produjo estas métricas en Neon, en orden de ejecución. [Corrida y anotación](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/49054378582)

| Variante | Ejecución (ms) | Bloques en caché | Bloques leídos | Bloques temporales escritos |
| --- | ---: | ---: | ---: | ---: |
| Por día, primera | 41,912 | 93 | 148 | 0 |
| Directa, primera | 6,005 | 231 | 0 | 0 |
| Directa, segunda | 4,703 | 228 | 0 | 0 |
| Por día, segunda | 4,083 | 228 | 0 | 0 |

Solo la primera consulta leyó bloques fuera de la caché compartida, así que esa muestra no permite comparar ambas variantes en frío. Con cero bloques leídos, la agrupación por día tardó 4,083 ms y la directa entre 4,703 y 6,005 ms. Se conserva la consulta por día. La corrida omitió la sincronización.

### Comparación del resumen de Estadísticas

El modo manual `medir-estadisticas` del flujo del piloto compara las dos sentencias anteriores al PR #205 (resumen y serie diaria) con la consulta combinada mediante `GROUPING SETS`. Ejecuta ambas variantes dos veces en orden A, B, B, A, en una transacción de solo lectura con cinco segundos de límite por sentencia. La anotación conserva las métricas por sentencia. Para comparar cada variante, suma los tiempos y los bloques del resumen y la serie de la misma repetición. Interpreta por separado la primera lectura si se calentó la caché durante la corrida.

La corrida del 13 de diciembre de 2026 sobre `86b6350` midió estas cuatro muestras en Neon. Cada fila de consultas separadas suma el resumen y la serie diaria de la misma repetición. [Corrida y anotación](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/49057129380)

| Variante y orden | Ejecución (ms) | Accesos a bloques en caché | Bloques leídos | Bloques temporales escritos |
| --- | ---: | ---: | ---: | ---: |
| Separadas, primera | 139,002 | 131 | 1.128 | 0 |
| Combinada, primera | 5,918 | 1.018 | 0 | 0 |
| Combinada, segunda | 4,995 | 1.018 | 0 | 0 |
| Separadas, segunda | 6,995 | 1.246 | 0 | 0 |

Entre las muestras con cero bloques leídos, la consulta combinada registró un tiempo entre 15 % y 29 % menor y 228 accesos menos a bloques en caché. Se conserva el cambio del PR #205. Solo la primera repetición leyó bloques fuera de caché, así que esta corrida no compara ambas variantes en frío. Las métricas corresponden a la ejecución de PostgreSQL, sin incluir red, renderizado ni la latencia de la página. GitHub Actions omitió la sincronización.

### Comparación de señales repetidas

El modo manual `medir-riesgos` compara las consultas del PR #203. La variante anterior agrega los IDs de modificaciones generales durante la agrupación. La variante acotada selecciona primero los 20 contratos destacados y luego reúne sus IDs de evidencia. Las ejecuciones A, B, B, A comparten una transacción de solo lectura con cinco segundos de límite por sentencia. La anotación registra tiempos y bloques de PostgreSQL.

La corrida del 16 de diciembre de 2026 sobre `0c6d0df` midió estas cuatro muestras en Neon, con la sincronización omitida. [Corrida y anotación](https://github.com/sevencallturtle-ops/Irregularidad_contratos/actions/runs/49830269153)

| Variante y orden | Ejecución (ms) | Accesos a bloques en caché | Bloques leídos | Bloques temporales escritos |
| --- | ---: | ---: | ---: | ---: |
| Anterior, primera | 12,081 | 256 | 23 | 0 |
| Acotada, primera | 0,231 | 39 | 0 | 0 |
| Acotada, segunda | 0,239 | 39 | 0 | 0 |
| Anterior, segunda | 0,311 | 273 | 0 | 0 |

La primera muestra de la variante anterior fue la única lectura en frío (23 bloques leídos), así que su tiempo no es comparable. Entre las muestras con caché caliente, la variante acotada tardó entre 0,231 y 0,239 ms frente a 0,311 ms y usó 39 accesos a bloques frente a 273 (unas 7 veces menos). Se conserva la consulta acotada del PR #203 y no se requiere cambio de código. Con una sola muestra caliente de la variante anterior y diferencias de décimas de milisegundo, la ventaja de tiempo es indicativa; la de bloques es clara. Las métricas corresponden a la ejecución de PostgreSQL, sin red ni renderizado.
