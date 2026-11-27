# Metodología de riesgo propuesta

Las señales se revisan en su contexto de modalidad, sector, periodo, territorio y calidad. Cada versión registra fórmula, umbral configurable, justificación, fecha de vigencia, universo, cobertura, evidencia y motivo de exclusión. Confianza alta exige claves y valores comparables confirmados, media usa evidencia parcial suficiente y la falta de datos esenciales deja el caso sin evaluar. Un cambio contractual aislado o una modalidad directa carecen por sí solos de valor concluyente.

| Regla candidata | Cálculo y condición de aplicación |
|---|---|
| Incremento | (actual − inicial) / inicial con inicial positivo y misma moneda. Exigir evidencia de los dos valores y validar su semántica con la fuente. |
| Adiciones/prórrogas y cambios | Contar eventos deduplicados por tipo y contrato. Comparar por modalidad y plazo. Fechas revisadas conservan la versión original. |
| Concentración de proveedor | Participación en valor o conteo dentro de entidad, sector y ventana; mostrar denominador y mínimo de contratos. Identidad ambigua excluida. |
| Contratos atípicos | Comparar cociente o distancia robusta a mediana dentro de cohorte comparable, con mínimo de observaciones y dispersión no nula. |
| Fragmentación y picos temporales | Medir agrupación por entidad, clase UNSPSC y ventana de fechas y observar suma y conteo. Verificar alcance y reglas aplicables antes de presentar evidencia. |
| Plazos | Días entre fechas comparables frente al plazo declarado normalizado. Revisar unidad y calendario. |
| Completitud | Campos aplicables ausentes / campos aplicables esperados. Indicador de cobertura/calidad. |
| Concurrencia | Oferentes únicos computables por proceso competitivo. Verificar deduplicación, lotes, modalidad y diferencia entre cero y desconocido. |

Los umbrales se aprueban tras calibración en F4. Cada regla cubre pruebas positivas, negativas, borde, datos insuficientes y reproducibilidad. El portal publica evidencia y fecha de cálculo con términos como «señal de riesgo» y «caso que requiere revisión».

## Reglas publicadas en el piloto · 1.0.0

| Regla | Cobertura evaluada | Umbral y calibración | Resultado reproducido |
|---|---|---|---|
| Información contractual incompleta | 5.000 contratos de SECOP II importados en Antioquia, con firmas del 1 al 9 de enero de 2026. | Contar ausencias entre objeto contractual, modalidad, estado y valor. Una ausencia activa la coincidencia. Textos vacíos equivalen a dato ausente; cero cuenta como valor registrado. | 0 coincidencias. La confianza alta describe la comprobación de presencia en estos campos. |
| Modificaciones generales repetidas | 104 eventos para 66 contratos, a partir de los primeros 100 contratos revisados. Los eventos cubren fechas posteriores a la firma. | Contar IDs distintos del tipo exacto «Modificacion General» por contrato. Umbral inicial de tres eventos, elegido para distinguir reiteración de uno o dos eventos en esta muestra. Confianza media por el alcance genérico de la clasificación y el corte parcial. | 2 coincidencias, con 9 y 6 eventos. |

La implementación calcula las coincidencias sobre tablas locales del piloto en cada consulta. Los umbrales y versiones se fijan en código para reproducibilidad. El explorador lista hasta 20 resultados por regla, informa el total y enlaza los eventos al conjunto oficial mediante sus claves. La versión inicial no atribuye significado económico a «Modificacion General». Evaluar otros indicadores requiere fuentes con valores comparables, tipos de evento inequívocos o cohortes con cobertura suficiente.
