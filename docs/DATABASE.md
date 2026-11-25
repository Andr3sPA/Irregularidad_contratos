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
