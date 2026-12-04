import { contractCsv } from "@/lib/contract-csv";
import { parseContractSearch } from "@/lib/contract-search";
import { safeSource } from "@/lib/public-contract";
import { listContracts } from "@/repositories/contracts";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const filters = parseContractSearch(Object.fromEntries(
    [...new Set(params.keys())].map((key) => [key, params.getAll(key).length > 1 ? params.getAll(key) : params.get(key)!]),
  ));
  if (!filters.success) return new Response("Filtros inválidos.", { status: 400 });

  try {
    const { results } = await listContracts(filters.data, { exportCsv: true });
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
        "Content-Disposition": 'attachment; filename="rastro-publico-secop-ii.csv"',
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response("La descarga no está disponible.", { status: 503 });
  }
}
