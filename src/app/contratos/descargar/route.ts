import { contractCsv } from "@/lib/contract-csv";
import { contractRangeError, parseContractSearch } from "@/lib/contract-search";
import { safeSource } from "@/lib/public-contract";
import { listContracts } from "@/repositories/contracts";

export async function GET(request: Request) {
  const params = new Map<string, string | string[]>();
  for (const [name, value] of new URL(request.url).searchParams) {
    const previous = params.get(name);
    if (Array.isArray(previous)) previous.push(value);
    else params.set(name, previous === undefined ? value : [previous, value]);
  }
  const filters = parseContractSearch(Object.fromEntries(params));
  if (!filters.success) return new Response(contractRangeError(filters.error) ?? "Filtros inválidos.", { status: 400 });

  try {
    const { results } = await listContracts(filters.data, { exportCsv: true });
    const { idContrato } = filters.data;
    const filename = idContrato ? `rastro-publico-secop-ii-${idContrato}.csv` : "rastro-publico-secop-ii.csv";
    const csv = contractCsv([
      ["ID SECOP II", "Referencia", "Entidad", "Departamento de la entidad", "Municipio de la entidad", "Fecha de firma", "Modalidad", "Estado", "Valor reportado", "Fuente oficial"],
      ...results.map((item) => [
        item.id, item.reference, item.entity, item.department, item.municipality, item.signedAt,
        item.modality, item.status, item.publishedValue, safeSource(item.sourceUrl),
      ]),
    ]);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("La descarga no está disponible.", { status: 503 });
  }
}
