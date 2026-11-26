import { PageHeading } from "@/components/ui/page-heading";

export const metadata = { title: "Metodología" };

export default function MethodologyPage() {
  return (
    <>
      <PageHeading title="Metodología">Cómo se identificarán y documentarán las señales de riesgo contractual.</PageHeading>
      <div className="max-w-2xl space-y-4 leading-relaxed text-slate-700">
        <p>Una señal de riesgo indica un caso que requiere revisión. La modalidad, el sector, el periodo y la disponibilidad de datos determinan qué comparaciones son válidas.</p>
        <p>Cada señal publicada incluirá la fórmula, los datos de origen, el umbral, las limitaciones y la versión del cálculo.</p>
        <p>El motor de análisis está pendiente. Aún no se han calculado señales.</p>
      </div>
    </>
  );
}
