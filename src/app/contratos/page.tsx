import Link from "next/link";
import { PageHeading } from "@/components/ui/page-heading";
import { contractPageLink, parseContractSearch, type ContractSearch } from "@/lib/contract-search";
import { searchContracts } from "@/repositories/contracts";

export const metadata = { title: "Contratos" };

const fields = [
  ["entidad", "Entidad", "text"], ["proveedor", "Código SECOP del proveedor", "text"],
  ["departamento", "Departamento de la entidad", "text"], ["municipio", "Municipio de la entidad", "text"],
  ["modalidad", "Modalidad", "text"], ["estado", "Estado", "text"], ["categoria", "Categoría UNSPSC", "text"],
  ["desde", "Firma desde", "date"], ["hasta", "Firma hasta", "date"],
  ["minimo", "Valor mínimo", "text"], ["maximo", "Valor máximo", "text"],
] as const;

function dateLabel(value: string) {
  return value.slice(0, 10).split("-").reverse().join("/");
}

function amountLabel(value: string) {
  const [integer, decimals] = value.split(".");
  const label = new Intl.NumberFormat("es-CO").format(BigInt(integer));
  return decimals ? label + "," + decimals : label;
}

function safeSource(value: string) {
  try {
    const url = new URL(value);
    return url.origin === "https://community.secop.gov.co" && !url.username && !url.password
      && url.pathname === "/Public/Tendering/OpportunityDetail/Index" ? url.href : null;
  } catch {
    return null;
  }
}

function Filters({ values }: { values?: ContractSearch }) {
  const inputStyle = "mt-1 w-full rounded border border-slate-400 bg-white p-2";
  return (
    <form action="/contratos" className="mb-8 rounded border border-slate-300 bg-white p-5">
      <label className="block font-semibold">
        Buscar por número, entidad u objeto
        <input name="q" defaultValue={values?.q} maxLength={120} className={inputStyle} />
      </label>
      <details className="mt-4" open={fields.some(([name]) => Boolean(values?.[name]))}>
        <summary className="cursor-pointer font-semibold">Filtros avanzados</summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fields.map(([name, label, type]) => (
            <label key={name} className="text-sm font-medium">
              {label}
              <input name={name} type={type} defaultValue={values?.[name]} maxLength={120}
                inputMode={name === "minimo" || name === "maximo" ? "decimal" : undefined} className={inputStyle} />
            </label>
          ))}
        </div>
      </details>
      <div className="mt-5 flex flex-wrap items-end gap-4">
        <label className="text-sm font-medium">
          Orden
          <select name="orden" defaultValue={values?.orden ?? "recientes"} className={inputStyle}>
            <option value="recientes">Firma más reciente</option>
            <option value="antiguos">Firma más antigua</option>
          </select>
        </label>
        <button type="submit" className="rounded bg-teal-800 px-5 py-2 font-semibold text-white hover:bg-teal-950">Buscar</button>
        <Link href="/contratos" className="py-2 underline">Limpiar filtros</Link>
      </div>
    </form>
  );
}

export default async function Page({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const parsed = parseContractSearch(await searchParams);
  let search: Awaited<ReturnType<typeof searchContracts>> | null = null;
  if (parsed.success) {
    try { search = await searchContracts(parsed.data); } catch { /* La página mantiene disponible el formulario. */ }
  }

  return (
    <>
      <PageHeading title="Contratos">Busca en el piloto de SECOP II para entidades ubicadas en Antioquia.</PageHeading>
      <section className="mb-6 border-l-4 border-teal-700 bg-white p-4" aria-label="Cobertura del piloto">
        <p>
          {search?.coverage.total
            ? `${new Intl.NumberFormat("es-CO").format(search.coverage.total)} contratos del piloto, con firmas del ${dateLabel(search.coverage.first!)} al ${dateLabel(search.coverage.last!)}. Cobertura parcial de enero de 2026.`
            : "Cobertura parcial de enero de 2026."}
        </p>
        <Link className="mt-2 inline-block underline" href="/fuentes">Consultar fuentes oficiales</Link>
      </section>
      <Filters values={parsed.success ? parsed.data : undefined} />
      {!parsed.success ? <p role="alert">Revisa los filtros o vuelve a la primera página.</p> : null}
      {parsed.success && !search ? <p role="status">La consulta de contratos no está disponible en este momento.</p> : null}
      {search && search.results.length === 0 ? <p role="status">No hay contratos para estos filtros.</p> : null}
      {search && search.results.length > 0 && (
        <section aria-labelledby="resultados">
          <h2 id="resultados" className="mb-3 text-xl font-semibold">Resultados</h2>
          <ul className="divide-y divide-slate-200 rounded border border-slate-300 bg-white">
            {search.results.map((record) => {
              const source = safeSource(record.sourceUrl);
              return (
                <li key={record.id} className="break-words p-5">
                  <h3 className="font-semibold">{record.reference || record.id}</h3>
                  <p className="mt-1 text-sm text-slate-700">{record.entity ?? "Entidad no disponible"} · {record.municipality ?? record.department} · {dateLabel(record.signedAt)}</p>
                  {record.subject && <p className="mt-2 line-clamp-3">{record.subject}</p>}
                  <p className="mt-2 text-sm">{[record.modality, record.status].filter(Boolean).join(" · ")}</p>
                  <p className="mt-1 text-sm">Valor reportado {record.publishedValue !== null ? amountLabel(record.publishedValue) : "no disponible"}</p>
                  {source && <a className="mt-2 inline-block text-sm font-semibold underline" href={source}>Ver proceso oficial</a>}
                </li>
              );
            })}
          </ul>
          {search.nextCursor && parsed.success && <Link className="mt-6 inline-block underline" href={contractPageLink(parsed.data, search.nextCursor)}>Siguiente página</Link>}
        </section>
      )}
    </>
  );
}
