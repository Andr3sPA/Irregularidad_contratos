import Link from "next/link";
import { PageHeading } from "@/components/ui/page-heading";
import { publicSections } from "@/lib/public-sections";

export default function HomePage() {
  return (
    <>
      <PageHeading title="Consulta la contratación pública colombiana">
        Explora contratos, entidades y proveedores a partir de los registros oficiales del SECOP.
      </PageHeading>
      <div className="mb-12 flex flex-wrap items-center gap-5">
        <Link href="/contratos" className="rounded-md bg-teal-800 px-5 py-3 font-semibold text-white hover:bg-teal-950">Consultar contratos</Link>
        <Link href="/fuentes" className="font-semibold underline">Ver fuentes y cobertura</Link>
      </div>
      <section aria-labelledby="estado" className="mb-12 border-l-4 border-teal-700 bg-white px-5 py-4">
        <h2 id="estado" className="font-semibold">Estado de los datos</h2>
        <p className="mt-1 text-slate-700">La publicación de los datos del piloto está pendiente. Las secciones del portal indicarán el periodo y el territorio cubiertos cuando haya datos.</p>
      </section>
      <section aria-labelledby="explorar">
        <h2 id="explorar" className="mb-4 font-serif text-2xl font-semibold">Explorar el portal</h2>
        <ul className="grid gap-px overflow-hidden rounded-lg border border-slate-300 bg-slate-300 sm:grid-cols-2">
          {publicSections.slice(1).map(({ path, title, description }) => (
            <li key={path} className="bg-white">
              <Link href={path} className="block h-full p-5 hover:bg-teal-50">
                <span className="block font-semibold underline">{title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-slate-700">{description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
