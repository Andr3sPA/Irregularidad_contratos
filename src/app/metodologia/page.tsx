import Link from "next/link";
import { PageHeading } from "@/components/ui/page-heading";
import { completenessFields, riskRules } from "@/services/risk-engine/rules";

export const metadata = { title: "Metodología" };

export default function MethodologyPage() {
  return (
    <>
      <PageHeading title="Metodología">Criterios verificables para revisar los datos y los cambios contractuales del piloto.</PageHeading>
      <div className="max-w-3xl space-y-6 leading-relaxed text-slate-700">
        <p>Las señales son observaciones de la muestra. Para valorar un caso se requiere revisar el expediente, el contexto contractual y la cobertura de la fuente.</p>
        {Object.values(riskRules).map((rule) => (
          <section key={rule.name} className="rounded border border-slate-300 bg-white p-5">
            <h2 className="mb-2 text-xl font-semibold">{rule.name}</h2>
            <p>{rule.formula} Se muestra una coincidencia al alcanzar {rule.threshold}.</p>
            <p className="mt-2">{rule.rationale}</p>
            <p className="mt-2">Versión {rule.version} · {rule.confidence}.</p>
            <p className="mt-2">{rule.limitation}</p>
            <a href={"https://www.datos.gov.co/api/views/" + rule.source} className="mt-2 inline-block underline">Ficha del conjunto en Datos Abiertos</a>
          </section>
        ))}
        <p>Campos evaluados para completitud: {completenessFields.map(({ label }) => label.toLowerCase()).join(", ")}. El valor cero se conserva como dato registrado.</p>
        <Link href="/riesgos" className="inline-block underline">Consultar señales del piloto</Link>
      </div>
    </>
  );
}
