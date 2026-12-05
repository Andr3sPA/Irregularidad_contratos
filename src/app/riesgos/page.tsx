import { TerritorialCoverageList } from "@/components/territorial-coverage";
import { readCoverage } from "@/repositories/coverage";
import Link from "next/link";
import { connection } from "next/server";
import { PageHeading } from "@/components/ui/page-heading";
import { readRiskExplorer } from "@/repositories/risk";
import { riskEvidenceUrl, riskRules } from "@/services/risk-engine/rules";

export const metadata = { title: "Señales de riesgo" };


export default async function RiskPage() {
  await connection();
  const [signals, coverage] = await Promise.allSettled([readRiskExplorer(), readCoverage()]);
  const view = signals.status === "fulfilled" ? signals.value : undefined;
  return (
    <>
      <PageHeading title="Señales de riesgo">Observaciones verificables sobre calidad de datos y cambios registrados en los contratos cargados de SECOP II.</PageHeading>
      <Link href="/metodologia" className="mb-6 inline-block underline">Consultar metodología y umbrales</Link>
      <section className="mb-8 border-l-4 border-teal-700 bg-white p-4" aria-label="Cobertura de señales">
        <TerritorialCoverageList rows={coverage.status === "fulfilled" ? coverage.value : undefined} />
        {view && (
          <>
            <p className="mt-2">La regla de completitud se aplica a {view.contracts.toLocaleString("es-CO")} contratos cargados.</p>
            <p className="mt-2">La evidencia de modificaciones contiene {view.modificationEvents} eventos en {view.contractsWithModifications} contratos. Los eventos pueden haberse registrado después del mes de firma.</p>
          </>
        )}
      </section>
      {!view ? <p role="status">Los resultados no están disponibles en este momento.</p> : (
        <>
          <section aria-labelledby="evidencia-territorial" className="mb-8 rounded border border-slate-300 bg-white p-5">
            <h2 id="evidencia-territorial" className="text-xl font-semibold">Evidencia de modificaciones por departamento</h2>
            <p className="mt-2 text-sm text-slate-700">
              Los recuentos corresponden a la evidencia cargada. Un contrato sin eventos en esta muestra puede tenerlos en SECOP II.
            </p>
            {view.territorialEvidence.length ? (
              <ul className="mt-3 divide-y divide-slate-200">
                {view.territorialEvidence.map(({ department, contracts, contractsWithModifications, modificationEvents }) => (
                  <li key={department} className="flex flex-wrap justify-between gap-x-4 py-2">
                    <strong>{department}</strong>
                    <span>
                      {contractsWithModifications.toLocaleString("es-CO")} de {contracts.toLocaleString("es-CO")} contratos con evidencia ·{" "}
                      {modificationEvents.toLocaleString("es-CO")} eventos
                    </span>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-3">La muestra aún no tiene contratos cargados.</p>}
          </section>
          <section aria-labelledby="repetidas" className="mb-8">
            <h2 id="repetidas" className="text-xl font-semibold">{riskRules.modifications.name}</h2>
            <p className="mt-2">{view.repeatedTotal} coincidencias · Umbral: {riskRules.modifications.threshold} eventos · Versión {riskRules.modifications.version}</p>
            <p className="mt-1 text-sm">{riskRules.modifications.confidence}. {riskRules.modifications.limitation}</p>
            {view.repeated.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-200 rounded border border-slate-300 bg-white">
                {view.repeated.map(({ id, reference, signal }) => (
                  <li key={id} className="break-words p-4">
                    <Link prefetch={false} href={"/contratos/" + encodeURIComponent(id)} className="font-semibold underline">{reference || id}</Link>
                    <p className="mt-1">{signal.count} eventos distintos. Identificadores: {signal.eventIds.join(", ")}.</p>
                    <a href={riskEvidenceUrl(riskRules.modifications.source, id)} className="text-sm underline">Consultar registros oficiales</a>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-3">La evidencia cargada no alcanza el umbral en ningún contrato.</p>}
          </section>
          <section aria-labelledby="incompletos">
            <h2 id="incompletos" className="text-xl font-semibold">{riskRules.completeness.name}</h2>
            <p className="mt-2">{view.incompleteTotal} coincidencias · Umbral: {riskRules.completeness.threshold} campo ausente · Versión {riskRules.completeness.version}</p>
            <p className="mt-1 text-sm">{riskRules.completeness.confidence}.</p>
            {view.incomplete.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-200 rounded border border-slate-300 bg-white">
                {view.incomplete.map(({ id, reference, signal }) => (
                  <li key={id} className="p-4">
                    <Link prefetch={false} href={"/contratos/" + encodeURIComponent(id)} className="font-semibold underline">{reference || id}</Link>
                    <p>Campos ausentes: {signal.absent.join(", ")}.</p>
                    <a href={riskEvidenceUrl(riskRules.completeness.source, id)} className="text-sm underline">Consultar registro oficial</a>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-3">Los cuatro campos evaluados están presentes en los contratos cargados.</p>}
          </section>
        </>
      )}
    </>
  );
}
