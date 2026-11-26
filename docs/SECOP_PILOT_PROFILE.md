# Perfilado del piloto SECOP II

Consulta de solo lectura del 26 de noviembre de 2026. La ventana usa el departamento de la entidad declarado por SECOP II y la fecha de firma en origen. Las fechas se consultaron como valores de calendario de Socrata, sin asignar zona horaria.

```sql
departamento = 'Antioquia'
AND fecha_de_firma >= '2026-01-01T00:00:00'
AND fecha_de_firma < '2026-02-01T00:00:00'
```

## Cobertura observada

- `jbjy-vk9h` devolvió 48.965 filas y 48.965 identificadores de contrato distintos y presentes. Todas tenían referencia al proceso de compra, código de proveedor, valor y enlace. La presencia de un campo no confirma su calidad.
- Se observaron 27.756 filas con `ultima_actualizacion` y 21.209 sin ese campo. La primera y última firma observadas fueron el 1 y el 31 de enero de 2026. Hubo 199 valores de contrato iguales a cero y el máximo publicado fue 58.177.856.941. El diccionario define el importe como valor total del contrato. El esquema carece de moneda por fila y no distingue aquí importe inicial y actualizado. Una publicación de CCE usa este campo para análisis en pesos; se conservará el valor reportado y se aplazarán conversiones y agregaciones por moneda hasta validar la unidad de la serie. [Ficha CCE](https://www.colombiacompra.gov.co/archivos/conjunto-datos-abier/contratos-electronicos) · [Ejemplo de CCE](https://operaciones.colombiacompra.gov.co/sites/cce_public/files/documentos_adicionales_oc/documentos_del_proceso_25.pdf).
- Con orden ascendente `fecha_de_firma,id_contrato`, la fila 5.000 se firmó el 9 de enero a las 14:51:43.504 y la siguiente a las 14:52:11.058. El piloto sería aproximadamente el 10,2 % del universo observado y concentraría los primeros días del mes. Las estadísticas publicarán esa cobertura parcial y el corte real de la corrida.
- Se probaron dos páginas de 25 sin solapamiento con cursor compuesto por firma e ID. La segunda coincidió con la página equivalente mediante offset. Usar cursor para la carga inicial, relecturas acotadas para cambios y reconciliación del mismo conjunto importado. `ultima_actualizacion` puede ayudar a detectar cambios, pero su ausencia impide usarla como único cursor.

## Vínculos y procedencia

En las primeras 30 filas, el cruce de `proceso_de_compra` con `p6dx-8zbt.id_del_proceso` produjo 0 coincidencias. En las primeras 60, hubo 3 coincidencias por `id_contrato`, con una fila de proceso por coincidencia y URL distinta en los tres casos. La búsqueda por referencia de proceso y la búsqueda de `noticeUID` como ID de proceso devolvieron 0 coincidencias en esas 60 filas; la igualdad de URL completa devolvió 0 en 25. En los primeros 30 contratos se encontraron 15 eventos en `cb9c-h8sn` con 15 identificadores distintos.

Estos son resultados de muestras iniciales ordenadas por fecha. Mantener como opcional la relación entre contrato y proceso. En fase 2.2 verificar coincidencia exacta de contrato, unicidad, consistencia de entidad y evidencia antes de vincular, y conservar los casos ambiguos sin enlace. Los enlaces de contratos observados apuntan a la oportunidad de SECOP II, con HTTPS y host `community.secop.gov.co`. La interfaz debe etiquetarlos como enlace al proceso oficial. Metadatos de contratos, procesos y adiciones reportan CC BY-SA 4.0. Aplicar atribución, referencia a la licencia e identificación de transformaciones. [Licencia](https://creativecommons.org/licenses/by-sa/4.0/) · [Metadatos de contratos](https://www.datos.gov.co/api/views/jbjy-vk9h) · [Metadatos de procesos](https://www.datos.gov.co/api/views/p6dx-8zbt) · [Metadatos de adiciones](https://www.datos.gov.co/api/views/cb9c-h8sn).

## Mapeo preliminar

| Origen | Destino y criterio |
|---|---|
| Contratos `id_contrato`, `referencia_del_contrato` | Clave única por dataset y referencia de consulta respectivamente. No usar la referencia para deduplicar. |
| `proceso_de_compra` y `urlproceso.url` | Conservar referencia cruda y enlace validado al proceso. Guardar la relación normalizada como nullable. |
| `codigo_entidad`, `nombre_entidad`, `departamento`, `ciudad` | Identidad SECOP II de entidad y sede reportada. Conservar ubicación original antes de resolver DIVIPOLA. |
| `codigo_proveedor`, `proveedor_adjudicado`, `tipodocproveedor` | Identidad SECOP II y política de publicación según tipo de proveedor. Omitir documentos de identidad, teléfonos, direcciones y datos bancarios. |
| `fecha_de_firma`, `fecha_de_inicio_del_contrato`, `fecha_de_fin_del_contrato`, `ultima_actualizacion` | Fechas de origen. Guardar precisión original para cursores y preservar nulos. |
| `valor_del_contrato` | Decimal exacto como valor total publicado, sin rellenar importe inicial, actualizado o moneda. |
| `objeto_del_contrato`, `descripcion_del_proceso`, `modalidad_de_contratacion`, `estado_contrato`, `codigo_de_categoria_principal` | Objeto, texto del proceso, modalidad, estado y código UNSPSC. Validar y renderizar texto de forma segura. |
| Procesos `id_del_proceso`, `id_contrato`, `codigo_entidad`, `referencia_del_proceso` | Candidatos de identidad, unión por contrato y comprobación de entidad. Resolver multiplicidad antes de consolidar. |
| Adiciones `identificador`, `id_contrato`, `tipo`, `fecharegistro` | Eventos de modificación enlazados por ID de contrato cuando coincida. El importe no aparece estructurado. |

## Carga confirmada en Neon

| Conjunto | Cobertura de la carga | Recuento verificado | Espacio de tablas e índices |
|---|---|---|---|
| SECOP II | Sede de la entidad en Antioquia; del 1 de enero de 2026 a las 00:09:03.676 al 9 de enero a las 14:51:43.504; 10,2 % de los 48.965 observados | 5.000 IDs distintos y enlaces oficiales, 43 contratos vinculados a proceso | 4.112.384 bytes |
| SECOP I | Misma sede declarada; firmas del 1 al 31 de enero de 2026 | 4.117 filas con ID físico y enlace oficial, 3.884 UID distintos | 1.572.864 bytes |

La suma de las relaciones ocupa aproximadamente 5,42 MiB. Esta medición incluye índices de estas tablas; el consumo de cómputo y transferencia necesita medición en la consola de Neon. Se repitieron 100 filas de SECOP I y el recuento se mantuvo en 4.117. Las 233 filas adicionales con UID repetido se distribuyen en 147 UID. Se preservan como filas de origen, a la espera de una regla de consolidación sustentada. Los importes de SECOP I conservan la moneda reportada; todas las filas indicaron «Peso Colombiano».

Entre los datos cargados se encontraron 312 referencias textuales compartidas después de recortar espacios y normalizar mayúsculas. En 212 referencias había más de un contrato de SECOP II o UID de SECOP I. Los cruces por texto se mantienen como diagnóstico y no se vinculan registros entre fuentes.

Ninguna fila cargada tenía estado con la cadena «cancel». En SECOP II hubo 609 con estado «terminado». El [catálogo de CCE](https://operaciones.colombiacompra.gov.co/transparencia/conjuntos-de-datos-abiertos) referencia el conjunto 8uyg-q2s6, pero su ficha de metadatos y endpoint JSON devolvieron HTTP 404. La cobertura de cancelaciones sigue sin confirmar; conservar estados originales y evitar inferir cancelación o borrado.
