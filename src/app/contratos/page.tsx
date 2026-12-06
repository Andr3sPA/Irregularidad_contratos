import { TerritorialCoverageList } from "@/components/territorial-coverage";
import Link from "next/link";
import { PageHeading } from "@/components/ui/page-heading";
import { contractPageLink, contractQueryString, contractRangeError, parseContractSearch, type ContractSearch } from "@/lib/contract-search";
import { amountLabel, dateLabel, safeSource } from "@/lib/public-contract";
import { listContracts } from "@/repositories/contracts";
import { readCoverage } from "@/repositories/coverage";

export const metadata = { title: "Contratos" };

const fields = [
  ["idContrato", "ID exacto del contrato SECOP II", "text"],
  ["entidad", "Entidad", "text"], ["codigoEntidad", "Código SECOP de la entidad", "text"], ["proveedor", "Código SECOP del proveedor", "text"],
  ["departamento", "Departamento de la entidad", "text"], ["municipio", "Municipio de la entidad", "text"],
  ["modalidad", "Modalidad", "text"], ["estado", "Estado", "text"], ["categoria", "Categoría UNSPSC", "text"],
  ["desde", "Firma desde", "date"], ["hasta", "Firma hasta", "date"],
  ["minimo", "Valor mínimo", "text"], ["maximo", "Valor máximo", "text"],
] as const;

function Filters({ values, departments }: { values: Record<string, string | string[] | undefined>; departments?: string[] }) {
  const fieldValue = (name: keyof ContractSearch) => {
    const value = values[name];
    return typeof value === "string" ? value.slice(0, 120) : undefined;
  };
  const exactDepartment = fieldValue("departamentoExacto");
  const exactMunicipality = fieldValue("municipioExacto");
  const inputStyle = "mt-1 w-full rounded border border-slate-400 bg-white p-2";
  return (
    <form action="/contratos" className="mb-8 rounded border border-slate-300 bg-white p-5">
      <label className="block font-semibold">
        Buscar por número, entidad u objeto
        <input name="q" defaultValue={fieldValue("q")} maxLength={120} className={inputStyle} />
      </label>
      <details className="mt-4" open={Boolean(exactDepartment || exactMunicipality) || fields.some(([name]) => Boolean(fieldValue(name)))}>
        <summary className="cursor-pointer font-semibold">Filtros avanzados</summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fields.map(([name, label, type]) => {
            const exact = name === "departamento" ? exactDepartment : name === "municipio" ? exactMunicipality : undefined;
            return (
              <label key={name} className="text-sm font-medium">
                {exact ? label + " (exacto)" : label}
                <input
                  name={exact ? name + "Exacto" : name}
                  list={name === "departamento" && departments?.length ? "departamentos-cargados" : undefined}
                  type={type}
                  defaultValue={exact || fieldValue(name)}
                  maxLength={120}
                  inputMode={name === "minimo" || name === "maximo" ? "decimal" : undefined}
                  className={inputStyle}
                />
              </label>
            );
          })}
        </div>
      </details>
      {Boolean(departments?.length) && <datalist id="departamentos-cargados">
        {departments?.map((department) => <option key={department} value={department} />)}
      </datalist>}
      <div className="mt-5 flex flex-wrap items-end gap-4">
        <label className="text-sm font-medium">
          Orden
          <select name="orden" defaultValue={fieldValue("orden") === "antiguos" ? "antiguos" : "recientes"} className={inputStyle}>
            <option value="recientes">Firma más reciente</option>
            <option value="antiguos">Firma más antigua</option>
          </select>
        </label>
        <button type="submit" className="rounded bg-teal-800 px-5 py-2 font-semibold text-white hover:bg-teal-950">Buscar</button>
        <Link href="/contratos" prefetch={false} className="py-2 underline">Limpiar filtros</Link>
      </div>
    </form>
  );
}

export default async function Page({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const parsed = parseContractSearch(params);
  const { cursor, ...firstPageParams } = params;
  const firstPage = cursor !== undefined ? (parsed.success ? parsed : parseContractSearch(firstPageParams)) : undefined;
  const rangeError = contractRangeError(parsed.error);
  const [results, territorialCoverage] = await Promise.allSettled([
    parsed.success ? listContracts(parsed.data) : undefined,
    readCoverage(),
  ]);
  const search = results.status === "fulfilled" ? results.value : undefined;
  const coverage = territorialCoverage.status === "fulfilled" ? territorialCoverage.value : undefined;
  const currentQuery = parsed.success ? contractQueryString(parsed.data, parsed.data.cursor) : "";

  return (
    <>
      <PageHeading title="Contratos">Busca contratos cargados desde SECOP II por entidad, proveedor o territorio.</PageHeading>
      <section id="cobertura" className="mb-6 border-l-4 border-teal-700 bg-white p-4" aria-label="Cobertura del piloto">
        <TerritorialCoverageList rows={coverage} />
        <Link className="mt-2 inline-block underline" href="/fuentes">Consultar fuentes oficiales</Link>
      </section>
      <Filters values={parsed.success ? parsed.data : params} departments={coverage?.map(({ department }) => department)} />
      {!parsed.success ? <p role="alert">{rangeError ?? (firstPage?.success ? "El cursor de esta página no es válido." : "Revisa los filtros para continuar.")}</p> : null}
      {parsed.success && !search ? <p role="status">La consulta de contratos no está disponible en este momento.</p> : null}
      {search && search.results.length === 0 ? <p role="status">No hay contratos para estos filtros.</p> : null}
      {search && search.results.length > 0 && (
        <section aria-labelledby="resultados">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="resultados" className="text-xl font-semibold">Resultados</h2>
            {parsed.success && <a className="text-sm underline" href={"/contratos/descargar?" + currentQuery}>Descargar esta página (CSV)</a>}
          </div>
          <ul className="divide-y divide-slate-200 rounded border border-slate-300 bg-white">
            {search.results.map((record) => {
              const source = safeSource(record.sourceUrl);
              return (
                <li key={record.id} className="break-words p-5">
                  <h3 className="font-semibold"><Link prefetch={false} className="underline" href={"/contratos/" + encodeURIComponent(record.id) + (currentQuery ? "?" + currentQuery : "")}>{record.reference || record.id}</Link></h3>
                  {record.reference && record.reference !== record.id && <p className="mt-1 text-sm text-slate-700">ID SECOP II {record.id}</p>}
                  <p className="mt-1 text-sm text-slate-700">{record.entity ?? "Entidad no disponible"} · {record.municipality ?? record.department} · {dateLabel(record.signedAt)}</p>
                  {record.subject && <p className="mt-2 line-clamp-3">{record.subject}</p>}
                  <p className="mt-2 text-sm">{[record.modality, record.status].filter(Boolean).join(" · ")}</p>
                  <p className="mt-1 text-sm">Valor reportado {record.publishedValue !== null ? amountLabel(record.publishedValue) : "no disponible"}</p>
                  {source && <a className="mt-2 inline-block text-sm font-semibold underline" href={source}>Ver proceso oficial</a>}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {(firstPage?.success || search?.nextCursor) && (
        <nav aria-label="Paginación de contratos" className="mt-6 flex flex-wrap gap-4">
          {firstPage?.success && <Link prefetch={false} className="underline" href={contractPageLink(firstPage.data)}>Volver a la primera página</Link>}
          {parsed.success && search?.nextCursor && <Link prefetch={false} className="underline" href={contractPageLink(parsed.data, search.nextCursor)}>Siguiente página</Link>}
        </nav>
      )}
    </>
  );
}
