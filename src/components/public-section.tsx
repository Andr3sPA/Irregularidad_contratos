import Link from "next/link";
import { PageHeading } from "@/components/ui/page-heading";
import type { publicSections } from "@/lib/public-sections";

export function PublicSection({ section }: { section: (typeof publicSections)[number] }) {
  return (
    <>
      <PageHeading title={section.title}>{section.description}</PageHeading>
      <section className="border-l-4 border-teal-700 bg-white p-6" aria-labelledby="coverage">
        <h2 id="coverage" className="text-lg font-semibold">Cobertura actual</h2>
        <p className="mt-2 text-slate-700">{section.empty}</p>
        <Link className="mt-4 inline-block font-semibold underline" href="/fuentes">Consultar fuentes oficiales</Link>
      </section>
    </>
  );
}
