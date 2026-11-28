import { PageHeading } from "@/components/ui/page-heading";

export const metadata = { title: "Fuentes" };

const sources = [
  { title: "SECOP II · Contratos electrónicos", href: "https://www.datos.gov.co/Gastos-Gubernamentales/SECOP-II-Contratos-Electr-nicos/jbjy-vk9h" },
  { title: "SECOP II · Procesos de contratación", href: "https://www.datos.gov.co/Estad-sticas-Nacionales/SECOP-II-Procesos-de-Contrataci-n/p6dx-8zbt" },
  { title: "SECOP I · Procesos de compra pública", href: "https://www.datos.gov.co/Estad-sticas-Nacionales/SECOP-I-Procesos-de-Compra-P-blica/f789-7hwg" },
];

export default function SourcesPage() {
  return (
    <>
      <PageHeading title="Fuentes oficiales">Colombia Compra Eficiente publica estos registros en el portal Datos Abiertos Colombia.</PageHeading>
      <ul className="space-y-3">
        {sources.map(({ title, href }) => <li key={href}><a href={href} className="font-semibold underline">{title}</a></li>)}
      </ul>
      <p className="mt-6 text-slate-700">El buscador publica los departamentos, fechas y recuentos de la muestra de SECOP II.</p>
    </>
  );
}
