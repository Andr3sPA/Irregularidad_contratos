export const completenessFields = [
  { key: "subject", label: "Objeto contractual" },
  { key: "modality", label: "Modalidad" },
  { key: "status", label: "Estado" },
  { key: "publishedValue", label: "Valor reportado" },
] as const;

export const riskRules = {
  completeness: {
    name: "Información contractual incompleta", version: "1.0.0", threshold: 1,
    source: "jbjy-vk9h", confidence: "Alta para la ausencia observada",
    formula: "Número de campos ausentes entre cuatro campos básicos.",
    rationale: "La falta de información afecta la comparabilidad y dificulta revisar el registro.",
    limitation: "La fuente puede tener información en documentos. Una ausencia en el conjunto no prueba un incumplimiento.",
  },
  modifications: {
    name: "Modificaciones generales repetidas", version: "1.0.0", threshold: 3,
    kind: "Modificacion General", source: "cb9c-h8sn", confidence: "Media para el patrón observado",
    formula: "Número de eventos distintos que la fuente clasifica como «Modificacion General» por contrato.",
    rationale: "Varios cambios registrados ofrecen un punto de partida para consultar el expediente y su contexto.",
    limitation: "El tipo general puede reunir cambios de distinto alcance. El recuento no identifica prórrogas, adiciones de valor ni cambios injustificados.",
  },
} as const;

export function evaluateCompleteness(values: Record<(typeof completenessFields)[number]["key"], string | null>) {
  const absent = completenessFields.filter(({ key }) => !values[key]?.trim()).map(({ label }) => label);
  return { triggered: absent.length >= riskRules.completeness.threshold, absent };
}

export function evaluateModifications(eventIds: readonly string[]) {
  const distinctIds = [...new Set(eventIds)];
  return { triggered: distinctIds.length >= riskRules.modifications.threshold, count: distinctIds.length, eventIds: distinctIds };
}

export function riskEvidenceUrl(source: "jbjy-vk9h" | "cb9c-h8sn", id: string) {
  const url = new URL("https://www.datos.gov.co/resource/" + source + ".json");
  url.search = new URLSearchParams({
    $where: "id_contrato = '" + id.replaceAll("'", "''") + "'",
    $select: source === "jbjy-vk9h" ? "id_contrato,objeto_del_contrato,modalidad_de_contratacion,estado_contrato,valor_del_contrato" : "identificador,id_contrato,tipo,fecharegistro",
    $limit: "100",
  }).toString();
  return url.href;
}
