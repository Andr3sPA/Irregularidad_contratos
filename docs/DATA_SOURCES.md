# Fuentes de información

Validación del 25 de noviembre de 2026. El editor de los conjuntos SECOP es la ANCP–Colombia Compra Eficiente y Datos Abiertos Colombia los distribuye mediante Socrata. [Catálogo CCE](https://operaciones.colombiacompra.gov.co/transparencia/conjuntos-de-datos-abiertos) · [Manual CCE](https://colombiacompra.gov.co/sites/cce_public/files/cce_documentos/cce_manual_datos_abiertos_0.pdf) · [Diccionario de contratos SECOP II](https://www.datos.gov.co/api/views/tpgh-j4di/files/9bddd846-dbec-44e4-ad07-682f96adfcda?download=true&filename=DiccionarioDeDatosAbiertos.pdf).

## Conjuntos oficiales consultados

Para todas las filas se consultaron metadatos y el endpoint JSON con GET y `$limit=1`. Resultado HTTP 200 sin autenticación por cada conjunto. Los campos son una selección del esquema observado. Los metadatos declaran cobertura nacional, actualización diaria y licencia CC BY-SA 4.0 en todos los casos; la frecuencia observada en producción queda por medir. Conservar atribución a CCE, enlaces y fecha, e identificar las transformaciones y condiciones de redistribución de los datos. La muestra verifica acceso y forma básica; el perfilado histórico, completitud y estabilidad corresponde a 2.1.

| Conjunto | ID y metadatos | Endpoint probado | Campos observados | Cobertura y calidad |
|---|---|---|---|---|
| SECOP I · procesos | [f789-7hwg](https://www.datos.gov.co/api/views/f789-7hwg) | [JSON](https://www.datos.gov.co/resource/f789-7hwg.json?%24limit=1) | uid, numero_de_contrato, cuantia_contrato, valor_total_de_adiciones, valor_contrato_con_adiciones, moneda, ultima_actualizacion, ruta_proceso_en_secop_i | CCE documenta desde 2011. Validar si UID identifica fila, contrato o adjudicación. |
| SECOP II · contratos | [jbjy-vk9h](https://www.datos.gov.co/api/views/jbjy-vk9h) | [JSON](https://www.datos.gov.co/resource/jbjy-vk9h.json?%24limit=1) | id_contrato, referencia_del_contrato, proceso_de_compra, codigo_entidad, codigo_proveedor, departamento, ciudad, fecha_de_firma, valor_del_contrato, ultima_actualizacion, urlproceso | CCE documenta desde 2015. Validar significado del valor, ubicación y destino del enlace; hay campos sensibles que deben excluirse. |
| SECOP II · procesos | [p6dx-8zbt](https://www.datos.gov.co/api/views/p6dx-8zbt) | [JSON](https://www.datos.gov.co/resource/p6dx-8zbt.json?%24limit=1) | id_del_proceso, id_adjudicacion, id_contrato, fecha_de_ultima_publicaci, proveedores_unicos_con, conteo_de_respuestas_a_ofertas, urlproceso | Desde el lanzamiento de SECOP II según catálogo. Incluye procesos sin contrato y posibles filas por adjudicación. |
| SECOP I · modificaciones de proceso | [36vw-pbq2](https://www.datos.gov.co/api/views/36vw-pbq2) | [JSON](https://www.datos.gov.co/resource/36vw-pbq2.json?%24limit=1) | id_proceso, id_modificacion, fecha_modificacion, campo_modificado, valor_anterior, valor_nuevo | Serie por medir. Valores textuales y potenciales cambios ajenos al contrato. |
| SECOP II · adiciones | [cb9c-h8sn](https://www.datos.gov.co/api/views/cb9c-h8sn) | [JSON](https://www.datos.gov.co/resource/cb9c-h8sn.json?%24limit=1) | identificador, id_contrato, tipo, descripcion, fecharegistro | Serie por medir. El esquema observado carece de importe estructurado de la adición. |
| SECOP II · ejecución | [mfmm-jqmq](https://www.datos.gov.co/api/views/mfmm-jqmq) | [JSON](https://www.datos.gov.co/resource/mfmm-jqmq.json?%24limit=1) | identificadorcontrato, tipoejecucion, fechadeentregaesperada, fechadeentregareal, porcentajedeavanceesperado, porcentaje_de_avance_real | Serie por medir. Validar granularidad por plan, artículo y evento. Catálogo CCE dice semanal y metadatos Socrata diaria. |
| SECOP II · facturas | [ibyt-yi2f](https://www.datos.gov.co/api/views/ibyt-yi2f) | [JSON](https://www.datos.gov.co/resource/ibyt-yi2f.json?%24limit=1) | id_contrato, id_pago, fecha_factura, valor_neto, valor_total, estado, pago_confirmado | Serie por medir. Separar montos netos, brutos y pago confirmado. Excluir cuentas y usuarios de pago. |
| SECOP I · PAA encabezado | [prdx-nxyp](https://www.datos.gov.co/api/views/prdx-nxyp) | [JSON](https://www.datos.gov.co/resource/prdx-nxyp.json?%24limit=1) | identificador_paa, codigo_entidad, anno_paa, ppto_total, fecha_ultima_actualizacion, codigo_municipio | Serie por medir. Indicador de planeación; excluir datos de contacto y validar detalle mediante descarga oficial. |
| SECOP II · PAA encabezado | [b6m4-qgqv](https://www.datos.gov.co/api/views/b6m4-qgqv) | [JSON](https://www.datos.gov.co/resource/b6m4-qgqv.json?%24limit=1) | id_plan_anual_de_adquisiciones, anno, codigo_entidad, version, identificador_requerimiento_compra, fecha_de_ultima_modificacion | Serie por medir. Separar versiones y distinguir planes de contratos firmados. |
| SECOP Integrado | [rpmr-utcd](https://www.datos.gov.co/api/views/rpmr-utcd) | [JSON](https://www.datos.gov.co/resource/rpmr-utcd.json?%24limit=1) | numero_del_contrato, numero_de_proceso, origen, valor_contrato, url_contrato | Serie y plataformas exactas por perfilar. Usar como contraste por solapamiento con fuentes primarias. |

SODA permite parámetros SoQL, proyección y paginación; `$limit` por defecto 1.000, máximo 50.000 para endpoints 2.0 según la documentación. El token de aplicación `X-App-Token` es opcional en consultas abiertas. Sin token, el tráfico comparte límites por IP; con token, Socrata asigna un grupo por aplicación y actualmente no limita salvo uso abusivo o malicioso, pero se reserva el derecho de cambiar esos límites. Ninguna opción es una cuota o SLA numérico garantizado. El cliente admite el secreto opcional `SOCRATA_APP_TOKEN`; configurarlo puede reducir los 429 por IP compartida, no los elimina como posibilidad. Iniciar con una sola petición concurrente y lotes pequeños; tratar 429 de forma reanudable. El cliente conserva tres intentos, respeta `Retry-After` cuando es válido y acota la pausa a 5 segundos para evitar bloqueos operativos excesivos. [Token y límites](https://dev.socrata.com/docs/app-tokens.html) · [Límite](https://dev.socrata.com/docs/queries/limit.html) · [Paginación](https://dev.socrata.com/docs/paging.html).

## Fuentes complementarias y por calificar

| Origen oficial | Canal documentado y datos | Validación pendiente |
|---|---|---|
| [DANE Geoportal](https://geoportal.dane.gov.co/) | [Guía](https://geoportal.dane.gov.co/descargas/mmra/MMRA2023_Guia%20de%20Descarga.pdf) de descargas y códigos DIVIPOLA, departamento/municipio e históricos. | Elegir versión y archivo exacto, comprobar descarga, licencia, cobertura temporal y calidad de equivalencias. |
| [TerriData DNP](https://terridata.dnp.gov.co/index-app.html) | Panel y descargas de estadísticas territoriales por indicador, municipio, departamento y periodo. | Seleccionar serie y archivo; verificar licencia aplicable, frecuencia, unidades, faltantes y acceso automatizado. |
| [Contraloría](https://www.contraloria.gov.co/atencion-al-ciudadano/datos%2Babiertos/seccion-datos-abiertos) | Catálogo de datos abiertos para evaluar fuentes de control fiscal. | Elegir un conjunto pertinente, comprobar formato, licencia, campos, acceso, vigencia y criterios de enlace. |
| [Procuraduría](https://www.procuraduria.gov.co/Pages/datos-abiertos.aspx) | Catálogo y [esquema de publicación 73t8-bnp5](https://www.datos.gov.co/Organismos-de-Control/Esquema-de-Publicaci-n-de-Informaci-n/73t8-bnp5/about_data) como referencia de inventario. | Elegir conjunto pertinente y evaluar licencia, cobertura, privacidad y acceso. El inventario describe publicaciones. |
| [GDELT DOC 2.0](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/) | API con consultas directas documentadas sin parámetro de clave; JSON/RSS, hasta 250 resultados de ArticleList y una ventana móvil de tres meses. Los términos oficiales permiten usar y redistribuir sin costo los conjuntos GDELT con cita y enlace. | La licencia de los conjuntos no concede por sí misma derechos sobre artículos de terceros. El 7 de diciembre de 2026 una consulta de prueba recibió HTTP 429; no hay una cuota numérica o SLA publicado confirmado. Candidato de descubrimiento/enlaces, no de republicación de artículos; revisar derechos por campo y precisión antes de adoptarlo. |
| [NewsAPI](https://newsapi.org/pricing) | Requiere API key. Developer: USD 0, 100 solicitudes/día, 24 h de retraso y búsqueda de hasta un mes. Business: USD 449/mes y 250.000 solicitudes/mes según la tarifa consultada el 7 de diciembre de 2026. | Developer solo para desarrollo/pruebas; sus términos excluyen staging/producción y prohíben republicar material con copyright. Los planes comerciales no eliminan la necesidad de derechos sobre contenido de terceros. No se adopta. [Términos](https://newsapi.org/terms) · [Autenticación](https://newsapi.org/docs/authentication). |
| [Guardian Open Platform](https://open-platform.theguardian.com/access/) | Requiere API key. Developer gratuito solo para uso no comercial, hasta 1 solicitud/segundo y 500/día. | Publicar contenido en sitios de terceros y otros usos comerciales requieren una clave comercial con cuota/precio según uso. No se adopta como alternativa gratuita para el portal. |
| [Google Noticias RSS](https://news.google.com/rss/search?q=SECOP%20Colombia&hl=es-419&gl=CO&ceid=CO:es-419) | Feed de resultados con títulos, enlaces, fecha y medio. Una muestra exploratoria de los cinco primeros títulos tuvo cuatro sobre contratos públicos o contratación estatal y uno sobre transparencia general. | El propio feed limita el uso a lectores personales no comerciales y prohíbe expresamente otros usos. No sirve para republicar en este portal. La muestra solo estima relevancia temática de títulos; no verifica artículos, coincidencias con contratos ni precisión de atribución. No se adopta. |
| [Portal SECOP II](https://www.colombiacompra.gov.co/base-conocimiento/ciudadanos-secop-ii) y portales de entidades | Consulta pública de expedientes, documentos de ejecución, versiones y exportaciones PAA en Excel/CSV. | Validar enlaces estables, formato, licencia, autenticación y vigencia por portal. Priorizar archivos abiertos y conservar enlace a ficha oficial. |

Cuando el canal complementario es un catálogo, su identificador, endpoint, formato final, cuotas, autenticación, frecuencia, licencia y cobertura se registrarán al elegir el archivo o conjunto. Las descargas y vínculos complementarios permanecen fuera de la ingestión del piloto.

### Alternativa de registro oficial para 5.3: multas y sanciones SECOP II

El conjunto oficial [SECOPII - Multas y Sanciones (`it5q-hg94`)](https://www.datos.gov.co/d/it5q-hg94) es publicado por la Agencia Nacional de Contratación Pública - Colombia Compra Eficiente. Sus metadatos asignan [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), que permite compartir y adaptar con atribución y compartir bajo la misma licencia. La licencia no concede por sí sola derechos de privacidad u otros derechos de terceros. El esquema publicado incluye `id_contrato`, `codigo_proveedor`, `fecha_evento`, `tipo_de_sancion`, `estado`, `numero_de_version` y `fecha_carga`; esos campos permiten evaluar un enlace por identificador oficial, sin reutilizar nombres ni identificaciones personales.

El 7 de diciembre de 2026, dos consultas agregadas al endpoint público encontraron 591 filas y 467 filas con `id_contrato` distinto de nulo y de `No definido` (79 %); las 124 restantes usan el marcador `No definido`. Estas cifras miden filas con una clave potencial, no contratos distintos ni coincidencias con la muestra cargada. En esa primera evaluación solo se consultaron metadatos, esquema y conteos agregados; no se descargaron filas individuales ni expedientes. El esquema y los conteos no validan el estado jurídico, la actualidad, las correcciones, la relación con una adjudicación ni la exactitud de un evento.

La fuente es una alternativa de registro público, no una fuente de noticias. Se implementó una consulta de solo lectura en las fichas de contrato con una proyección mínima, sin nombres personales ni almacenamiento local. Antes de concluir la tarea 5.3, revisar una muestra de expedientes mediante sus enlaces oficiales, validar versiones y significado de `estado`, medir la coincidencia real con contratos cargados y resolver qué campos pueden publicarse. Cualquier resultado debe presentarse como una multa o sanción reportada por la fuente, con fecha, versión y enlace; no como prueba de corrupción ni de conducta delictiva. La tarea 5.3 permanece EN VALIDACIÓN.

En una revisión de solo lectura del mismo día, un agregado sobre las 591 filas contó 381 con estado `A la espera de aprobación`, 144 `Publicado por el administrador de la plataforma`, 33 `Rechazado por el administrador de la plataforma` y 33 `Borrador`. Una muestra intencional de diez filas con `numero_de_version > 1` incluyó estados pendientes y publicados, con versiones de 2 a 10; el agregado encontró versiones hasta 15. No se emparejaron versiones anteriores del mismo evento, por lo que esto solo confirma etiquetas y números observados, no la historia de cambios ni la firmeza legal de una sanción. La [guía pública de SECOP II de CCE](https://www.colombiacompra.gov.co/base-conocimiento/ciudadanos-secop-ii) trata sobre búsqueda ciudadana, no establece el significado jurídico de esos estados. No presentar `Publicado por el administrador de la plataforma` como prueba de sanción en firme.

Los metadatos de [Multas y Sanciones](https://www.datos.gov.co/api/views/it5q-hg94) y [Contratos Electrónicos](https://www.datos.gov.co/api/views/jbjy-vk9h) describen `id_contrato` en ambos casos como el identificador de contrato generado por la plataforma. Una comparación pública acotada (no un `JOIN` entre conjuntos) filtró el conjunto de contratos por los ocho IDs no vacíos distintos que aparecieron en la muestra anterior de diez multas/sanciones. El endpoint de contratos devolvió `count(*) = 8` y `count_distinct(id_contrato) = 8`: los ocho IDs de esa muestra aparecieron en el otro conjunto oficial en el momento de la consulta. No es un cruce de los 591 registros ni de las 467 claves potenciales, no estima cobertura y no valida la exactitud de una sanción.

En una comprobación pública posterior del 7 de diciembre de 2026, una proyección de solo `id_contrato` devolvió las 467 filas con clave potencial. Había 414 claves distintas. Cinco consultas secuenciales y acotadas al conjunto oficial de contratos encontraron 411 claves distintas y 411 filas; las tres restantes no aparecieron en ese conjunto en el momento de la consulta. La intersección observada fue 411/414 (99,3 %) de las claves distintas consultadas. Es una coincidencia entre conjuntos públicos, no una tasa de precisión, cobertura de sanciones ni coincidencia con la base local. Solo se compararon identificadores; no se descargaron expedientes ni campos personales, y no se usó token.

No se midió la coincidencia con contratos locales: esta sesión no tiene `.env` ni `DATABASE_URL`, y `npm run db:check` no pudo cargar `drizzle-orm` desde `node_modules`. No se consultaron ni exportaron IDs de la base local. La intersección pública de la muestra no reemplaza el join real con el piloto; no se hizo ninguna ingesta.

La documentación de [tokens y límites de Socrata](https://dev.socrata.com/docs/app-tokens.html) no fija una cuota numérica ni un SLA: sin token, las solicitudes comparten el límite por IP; con token, Socrata asigna un grupo por aplicación, puede limitar el uso abusivo y se reserva el derecho de cambiar los límites. Mantener consultas secuenciales y acotadas y respetar `429`. Esta verificación no requirió token.

### Evaluación de alternativas de noticias (tarea 5.3)

Consultadas el 7 de diciembre de 2026: los [términos de GDELT](https://www.gdeltproject.org/about.html) permiten el uso y la redistribución sin costo de sus conjuntos con cita y enlace al proyecto. La [API DOC 2.0](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/) documenta consultas directas, JSON/RSS, hasta 250 resultados de ArticleList y una ventana móvil de tres meses. Los ejemplos no documentan una clave de API ni se encontró una cuota numérica o SLA. Esto no licencia automáticamente el texto, imágenes o títulos de medios de terceros que la API indexa; cualquier uso de esos campos requiere revisión independiente. GDELT es la opción de menor costo para explorar cobertura y enlaces, pero no se incorporará ni republicará contenido periodístico hasta validar los campos y una muestra pertinente.

Una única consulta previa por `SECOP` o `contratación pública` recibió HTTP 429 después de 14,3 s y no devolvió artículos. No se reintentó. No fue posible revisar precisión ni medir el tamaño o latencia de una respuesta exitosa; este error no determina una cuota estable ni el comportamiento normal del servicio. La tarea 5.3 sigue pendiente de confirmar derechos por campo y revisar una muestra pertinente.

NewsAPI ofrece una prueba gratuita, pero el [plan Developer](https://newsapi.org/pricing) permite 100 solicitudes diarias con 24 horas de retraso y solo en desarrollo/pruebas; sus [términos](https://newsapi.org/terms) prohíben staging, producción y republicar contenido protegido. La tarifa Business consultada era USD 449 al mes. Guardian ofrece 500 solicitudes diarias a una por segundo sin costo únicamente para uso no comercial; publicar en sitios de terceros requiere acceso comercial con precio por uso. Ninguno satisface a la vez los requisitos de producción, derechos y bajo costo.

No se agregó un cliente open source: llamar la API con el `fetch` existente no cambia derechos de uso, precisión ni límites. El feed de Google Noticias ya evaluado se descarta por sus propias condiciones de uso personal no comercial. 5.3 permanece PENDIENTE.

### Acceso a métricas de consumo de Neon (9.5 y 10.2)

La [API de consumo v2](https://neon.com/docs/reference/api/consumption/get-consumption-history-per-project-v2) incluye métricas de almacenamiento por proyecto, entre ellas `root_branch_bytes_month`, `child_branch_bytes_month` y `snapshot_storage_bytes_month`, pero está disponible solo en planes de uso medido Launch, Scale, Agent, Business o Enterprise; la documentación no incluye Free y advierte que puede responder 403. El endpoint heredado de [consumo por proyecto](https://neon.com/docs/reference/api/consumption/get-consumption-history-per-project) cubre los planes Scale, Business y Enterprise heredados. La historia comienza al entrar en un plan elegible y tiene ventanas máximas de 60 días (diaria) o un año (mensual).

La consulta requiere una clave Bearer `NEON_API_KEY`, `org_id`, fechas, granularidad y métricas; `project_ids` es un filtro opcional. Aunque la clave pueda limitarse a un proyecto, Neon documenta que tiene permisos de Editor para modificar recursos de ese proyecto; por el alcance superior al de una lectura de facturación, no se recomienda guardarla en Actions para este fin. Si el proyecto está en Neon Free, la vía de menor riesgo para obtener consumo facturable es revisar manualmente la consola Neon y registrar sus valores; una API key no habilita un plan no elegible. No se inspeccionó la facturación ni se creó o leyó ninguna clave. 9.5 y 10.2 siguen en validación hasta contrastar el crecimiento lógico con consumo facturable.

Fuentes: [API keys y alcance de claves de proyecto](https://neon.com/docs/manage/api-keys) · [planes](https://neon.com/pricing).

### Evaluación de una alternativa RSS

El 7 de diciembre de 2026 se inspeccionaron los cinco primeros títulos del feed de Google Noticias para «SECOP Colombia». Cuatro de cinco se referían explícitamente a contratos públicos o contratación estatal; uno trataba de transparencia general sin una referencia clara a compras públicas. Es una evaluación temática de títulos, no de contenido completo, coincidencia con expedientes SECOP ni precisión estadística de la fuente.

El feed declara: «solely for the purpose of rendering Google News results within a personal feed reader for personal, non-commercial use» y prohíbe expresamente cualquier otro uso. Por tanto, aunque esta pequeña muestra parezca pertinente, el feed no es apto para redistribuir resultados en el portal. No se guardaron ni publicaron títulos o artículos. [Condiciones incluidas en la respuesta RSS consultada](https://news.google.com/rss/search?q=SECOP%20Colombia&hl=es-419&gl=CO&ceid=CO:es-419).

Consulta el [perfilado del piloto SECOP II](SECOP_PILOT_PROFILE.md) para ver la cobertura observada, las pruebas de paginación y los cruces entre conjuntos.

## Evidencia complementaria del piloto SECOP II

Validación del 26 de noviembre de 2026 sobre los primeros 100 contratos del piloto y sus seis entidades. Los recuentos se obtuvieron en SoQL y se refieren solo a esa muestra.

| Fuente | Cobertura observada | Uso inicial |
|---|---|---|
| Adiciones, cb9c-h8sn | 104 eventos, 104 identificadores distintos y 66 contratos asociados. Los 104 eventos tenían tipo y fecha. | Guardar ID, contrato, tipo y fecha. El contrato puede tener varios eventos. El dataset carece de importe estructurado de la modificación. |
| Ejecución, mfmm-jqmq | 704 filas con identificador físico distinto en 78 contratos. Las 704 tenían fecha de creación y campo de progreso real. | Guardar el tipo y los avances y fechas reportados por fila. El progreso de una fila puede corresponder a una entrega o un artículo. Las filas no se convierten directamente en un porcentaje global por contrato. |
| PAA de SECOP II, b6m4-qgqv | Seis planes del año 2026 para seis códigos de entidad. | Referencia de planeación por entidad y año. Mantener versiones y evitar inferir relaciones a contratos por coincidencia de entidad. No conservar contactos. |
| Archivos históricos 2026, dmgg-8hin | 4.934 filas y 4.934 IDs de documento distintos. Coincidieron los 100 IDs de contrato de la muestra con `n_mero_de_contrato`. El cruce por la referencia visible del contrato devolvió cero filas. | Referenciar el catálogo oficial por ID de contrato. Se verificó el índice de documentos, sin abrir ni descargar los archivos. |

CCE enlaza dmgg-8hin desde su página «Archivos Descarga Desde 2025». Datos Abiertos devuelve el título «SECOP II - Archivos Descarga Histórico 2026». Los metadatos y el endpoint JSON de la ficha contestaron HTTP 200. El esquema incluye `n_mero_de_contrato`, `id_documento`, `proceso`, `nombre_archivo`, `fecha_carga` y `url_descarga_documento`. La ficha de CCE declara actualización diaria y los metadatos Socrata reportan CC BY-SA 4.0. El periodo de publicación observado y la disponibilidad real de cada descarga quedan por verificar. [CCE](https://www.colombiacompra.gov.co/archivos/conjunto-datos-abier/secop-ii-archivos-descarga-desde-2025) · [Metadatos](https://www.datos.gov.co/api/views/dmgg-8hin) · [Endpoint JSON probado](https://www.datos.gov.co/resource/dmgg-8hin.json?%24limit=1).

### Inspección territorial de SECOP II

El campo departamento identifica la sede registrada de la entidad que publica. La consulta agrupada por departamento de enero de 2026 devolvió 34 etiquetas, incluida No Definido. Distrito Capital de Bogotá aparece separado de Cundinamarca. Se conserva la etiqueta de origen para trazabilidad y se homologarán casos territoriales antes de publicar comparaciones.

Desde la raíz y con Node.js 22, ejecutar:

```sh
node --env-file-if-exists=.env --experimental-strip-types scripts/inspect-secop-departments.ts --month=2026-01
node --env-file-if-exists=.env --experimental-strip-types scripts/inspect-secop-departments.ts --from=2026-01-12 --until=2026-01-19
```

El script devuelve recuentos de filas desde el endpoint público sin descargar contratos ni conectarse a Neon. Una consulta independiente sin credenciales confirmó los volúmenes semanales de Caldas y Quindío. Consultar el plan para los valores de referencia y su fecha.

La segunda forma inspecciona una ventana común para todos los departamentos. Incluye las firmas desde la medianoche de `--from` y excluye las firmas desde la medianoche de `--until`. Usa una sola forma por ejecución. Se puede añadir `--department="Distrito Capital de Bogotá"` para consultar una etiqueta exacta; el filtro es solo de lectura.

Para evaluar un alcance configurado, el inspector reutiliza su etiqueta y fechas:

```sh
npm run secop:inspect -- --scope=valle
npm run secop:inspect -- --scope=valle --by-day
npm run secop:inspect -- --scope=valle --check-ids
npm run secop:inspect -- --scope=atlantico --check-ids
npm run secop:inspect -- --scope=cundinamarca --plan-windows
npm run secop:inspect -- --scope=santander --plan-windows
```

`--scope` también acepta `bogota`. La lectura agrupada permite confirmar el volumen de origen antes de descargar solo los identificadores. Los alcances de evaluación siguen siendo de solo lectura.

`--by-day` devuelve el recuento de filas por día de firma para un solo departamento. Úsalo para dimensionar ventanas de carga. Solo aparecen días con registros y las fechas siguen el intervalo con fin excluido. La consulta trae agregados y se ejecuta por separado de `--check-ids`. La columna `superaTopePiloto` marca los días que exceden las 5.000 filas de origen. Verifica IDs únicos antes de decidir el tamaño de la ventana.

```sh
node --experimental-strip-types scripts/inspect-secop-departments.ts --from=2026-01-12 --until=2026-01-19 --department="Distrito Capital de Bogotá"
node --experimental-strip-types scripts/inspect-secop-departments.ts --from=2026-01-12 --until=2026-01-19 --department="Distrito Capital de Bogotá" --check-ids
```

`--check-ids` acepta un alcance registrado o una ventana explícita con la etiqueta exacta del departamento. Para verificar un tramo de un alcance registrado, agrega ambas fechas dentro de ese alcance. La consulta pública lee solo `id_contrato`, cuenta IDs únicos y repetidos en memoria y falla si recibe el límite de 50.000 filas, para no presentar un resultado posiblemente truncado. No descarga el detalle contractual ni se conecta a Neon.

#### Evaluación de Bogotá D.C. como distrito

El 7 de diciembre de 2026 se volvió a consultar SoQL para las firmas entre el 12 y el 19 de enero de 2026 (fin excluido). El agregado por sede registró 33.925 filas para «Distrito Capital de Bogotá». Un desglose diario de la misma ventana produjo:

| Día de firma | Filas de origen |
|---|---:|
| 12 de enero | 1.821 |
| 13 de enero | 6.566 |
| 14 de enero | 6.568 |
| 15 de enero | 6.113 |
| 16 de enero | 7.087 |
| 17 de enero | 3.614 |
| 18 de enero | 2.156 |

Cuatro de los siete días exceden el límite de 5.000 filas por ejecución, y el total semanal requeriría al menos siete ciclos de hasta 5.000 filas. La comprobación de solo lectura devolvió 33.925 valores de `id_contrato`: 33.925 IDs únicos, cero IDs repetidos y cero filas duplicadas. No se descargó el detalle contractual ni se cargaron datos en Neon. Bogotá no se añade como alcance de ingesta ni se publica aún: falta dimensionar almacenamiento y consumo para ese volumen. La inspección conserva «Distrito Capital de Bogotá» como etiqueta de origen y no lo agrupa con Cundinamarca.

La estimación lineal anterior se complementó con una medición del conjunto completo de contratos: el 7 de diciembre de 2026, `npm run db:storage:bogota` descargó y cargó 33.925 filas únicas en PGlite bajo las cuatro migraciones actuales. El delta de `pg_database_size` fue 29.442.048 bytes (28,078125 MiB); la consulta de origen confirmó el mismo conteo y ningún ID duplicado. El método reproducible y el detalle del tamaño de heap, índices y TOAST están en [la documentación de base de datos](DATABASE.md#medición-local-de-los-contratos-de-bogotá).

Esta medición cubre solo la tabla contractual y su índice, sin procesos relacionados, modificaciones, ejecución ni checkpoint; no es una huella total del importador ni almacenamiento facturable de Neon. La medición local aporta evidencia de los 33.925 contratos, pero no autoriza la ingesta. 9.5 sigue pendiente de contrastar el consumo real del proveedor y evaluar el costo de las relaciones complementarias.

`npm run secop:inspect -- --scope=bogota --plan-windows` usa el mismo recuento diario para proponer intervalos de hasta 5.000 filas. Los intervalos empiezan en el primer día con filas del grupo y terminan al día siguiente del último, con fin excluido. Si un solo día supera el límite, aparece por separado para evaluar un corte más fino. Los intervalos se calculan con las filas de origen observadas. Antes de cargar, verifica los IDs con `npm run secop:inspect -- --scope=bogota --from=2026-01-12 --until=2026-01-13 --check-ids` para el tramo del 12 de enero, por ejemplo.
