import { contractDateRangeLink, monthlyContractsLink, territorialContractsLink } from "@/lib/contract-search";
import { TerritorialCoverageList } from "@/components/territorial-coverage";
import { readCoverage } from "@/repositories/coverage";
import Link from "next/link";
import { connection } from "next/server";
import { PageHeading } from "@/components/ui/page-heading";
import { amountLabel, dateLabel, isPublicCode } from "@/lib/public-contract";
import { readRiskExplorer } from "@/repositories/risk";
import { Relationships } from "@/components/relationships";
import { readRelationships } from "@/repositories/relationships";
import { readStatistics, type WeeklyTerritory } from "@/repositories/statistics";

export const metadata = { title: "Estadísticas" };


const integer = new Intl.NumberFormat("es-CO");

function Distribution({ id, title, rows }: {
  id: string; title: string; rows: { label: string | null; total: number; href?: string }[];
}) {
  const maximum = Math.max(1, ...rows.map(({ total }) => total));
  return (
    <section aria-labelledby={id} className="rounded border border-slate-300 bg-white p-5">
      <h2 id={id} className="mb-4 text-xl font-semibold">{title}</h2>
      {rows.length ? (
        <ul className="space-y-3">
          {rows.map(({ label, total, href }, index) => (
            <li key={href ?? label ?? index}>
              <div className="flex items-start justify-between gap-4 text-sm">
                {href ? <Link prefetch={false} href={href} className="break-words underline">{label}</Link> : <span>{label || "Sin información"}</span>}
                <span className="shrink-0 font-semibold tabular-nums">{integer.format(total)}</span>
              </div>
              <div aria-hidden="true" className="mt-1 h-1.5 rounded bg-slate-100">
                <div className="h-full rounded bg-teal-700" style={{ width: `${100 * total / maximum}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : <p>Sin registros para este grupo.</p>}
    </section>
  );
}

function WeeklyBreakdown({ rows }: { rows: WeeklyTerritory[] }) {
  return (
    <section aria-labelledby="semanal" className="mt-6 rounded border border-slate-300 bg-white p-5">
      <h2 id="semanal" className="text-xl font-semibold">Contratos por semana y departamento</h2>
      <p className="mt-2 text-sm text-slate-700">
        Hasta ocho semanas calendario, de lunes a domingo, a partir de la firma más reciente cargada.
        Cada fila muestra los contratos de la muestra y en cuántos días se registraron firmas.
      </p>
      {!rows.length ? <p className="mt-3">Sin firmas cargadas para este desglose.</p> : (
        <div className="mt-4 overflow-x-auto">
          <table aria-labelledby="semanal" className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-300">
                <th scope="col" className="py-2 pr-3">Semana</th>
                <th scope="col" className="py-2 pr-3">Sede de la entidad</th>
                <th scope="col" className="py-2 pr-3 text-right">Contratos</th>
                <th scope="col" className="py-2 text-right">Días con firmas</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ department, weekStart, weekEnd, total, observedDays }) => (
                <tr key={weekStart + "|" + department} className="border-b border-slate-200">
                  <td className="py-2 pr-3">{dateLabel(weekStart)} al {dateLabel(weekEnd)}</td>
                  <th scope="row" className="py-2 pr-3">
                    <Link prefetch={false} href={territorialContractsLink(department, weekStart, weekEnd)} className="underline">
                      {department}
                    </Link>
                  </th>
                  <td className="py-2 pr-3 text-right tabular-nums">{integer.format(total)}</td>
                  <td className="py-2 text-right tabular-nums">{observedDays} de 7</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default async function Page() {
  await connection();
  const [statistics, signals, relationships, coverage] = await Promise.allSettled([readStatistics(), readRiskExplorer(), readRelationships(), readCoverage()]);
  const data = statistics.status === "fulfilled" ? statistics.value : null;
  const risk = signals.status === "fulfilled" ? signals.value : null;
  const summary = data?.summary;
  return (
    <>
      <PageHeading title="Estadísticas">Distribución y relaciones de los contratos SECOP II cargados.</PageHeading>
      <section aria-label="Cobertura de estadísticas" className="mb-6 border-l-4 border-teal-700 bg-white p-4">
        <TerritorialCoverageList rows={coverage.status === "fulfilled" ? coverage.value : undefined} />
        <Link className="mt-2 inline-block underline" href="/fuentes">Consultar fuentes oficiales</Link>
      </section>
      {!data || !summary ? <p role="status">Las estadísticas no están disponibles en este momento.</p> : (
        <>
          <dl className="mb-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded border border-slate-300 bg-white p-5">
              <dt>Contratos cargados</dt><dd className="mt-1 text-2xl font-semibold">{integer.format(summary.total)}</dd>
            </div>
            <div className="rounded border border-slate-300 bg-white p-5">
              <dt>Suma de valores reportados</dt><dd className="mt-1 break-words text-2xl font-semibold">{summary.reportedAmount === null ? "No disponible" : amountLabel(summary.reportedAmount)}</dd>
              <dd className="mt-1 text-sm text-slate-700">{integer.format(summary.amountsPresent)} registros con valor. El conjunto no declara la moneda por fila.</dd>
            </div>
          </dl>
          <div className="grid gap-4 lg:grid-cols-2">
            <Distribution id="departamentos" title="Departamento de la entidad" rows={coverage.status === "fulfilled" ? coverage.value.map(({ department, total }) => ({ label: department, total })) : []} />
            <Distribution id="modalidades" title="Modalidades de contratación" rows={data.modalities} />
            <Distribution id="entidades" title="Entidades con más contratos en el piloto" rows={data.entities.map((entry) => ({
              ...entry, label: entry.label || entry.code, href: isPublicCode(entry.code) ? "/entidades/" + encodeURIComponent(entry.code) : undefined,
            }))} />
            <Distribution id="dias" title="Contratos por día de firma" rows={data.daily.map(({ label, total }) => ({
              label: dateLabel(label), total, href: contractDateRangeLink(label, label),
            }))} />
            <Distribution id="meses" title="Contratos por mes de firma" rows={data.monthly.map(({ label, total }) => ({
              label: label.split("-").reverse().join("/"), total, href: monthlyContractsLink(label),
            }))} />
            <Distribution id="cambios" title="Tipos de modificación en la evidencia cargada" rows={data.modifications} />
          </div>
          <div className="mt-4">
            <Distribution id="municipios" title="Municipios con más contratos cargados" rows={data.municipalities.map(({ municipality, department, total }) => ({
              label: municipality + ", " + department,
              total,
              href: "/contratos?" + new URLSearchParams({
                departamentoExacto: department, municipioExacto: municipality ?? "",
              }),
            }))} />
          </div>
          <WeeklyBreakdown rows={data.weekly} />
          <Relationships data={relationships.status === "fulfilled" ? relationships.value : null} />
          <section aria-labelledby="senales" className="mt-6 rounded border border-slate-300 bg-white p-5">
            <h2 id="senales" className="text-xl font-semibold">Señales del piloto</h2>
            <p className="mt-2">{risk ? `${risk.incompleteTotal} coincidencias de completitud y ${risk.repeatedTotal} por modificaciones generales repetidas.` : "El recuento de señales no está disponible."}</p>
            {risk && <p className="mt-1 text-sm">La evidencia de modificaciones contiene {risk.modificationEvents} eventos en {risk.contractsWithModifications} contratos.</p>}
            <Link href="/riesgos" className="mt-2 inline-block underline">Ver señales y evidencia</Link>
          </section>
        </>
      )}
    </>
  );
}
