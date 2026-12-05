import Link from "next/link";
import { isPublicCode } from "@/lib/public-contract";
import type { readRelationships } from "@/repositories/relationships";

const percent = new Intl.NumberFormat("es-CO", { style: "percent", maximumFractionDigits: 1 });

function ProfileLink({ kind, code, label }: { kind: "entidades" | "proveedores"; code: string; label: string }) {
  return isPublicCode(code)
    ? <Link prefetch={false} className="break-words underline" href={`/${kind}/${encodeURIComponent(code)}`}>{label}</Link>
    : <span>{label}</span>;
}

export function Relationships({ data }: { data: Awaited<ReturnType<typeof readRelationships>> | null }) {
  return (
    <section aria-labelledby="relaciones" className="mt-6 rounded border border-slate-300 bg-white p-5">
      <h2 id="relaciones" className="text-xl font-semibold">Relaciones entre entidades y proveedores</h2>
      <p className="mt-2 text-sm">Las proporciones se calculan sobre todos los contratos de cada entidad en la muestra. Los vínculos describen registros del piloto SECOP II.</p>
      {!data ? <p className="mt-3" role="status">Las relaciones no están disponibles en este momento.</p> : (
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <section aria-labelledby="relaciones-recurrentes">
            <h3 id="relaciones-recurrentes" className="font-semibold">Contrataciones recurrentes</h3>
            {data.pairs.length ? (
              <ul className="mt-2 divide-y divide-slate-200">
                {data.pairs.map((row) => (
                  <li key={row.entity_code + "/" + row.supplier_code} className="py-3 text-sm">
                    <ProfileLink kind="entidades" code={row.entity_code} label={row.entity_name || row.entity_code} />
                    <span> · </span>
                    <ProfileLink kind="proveedores" code={row.supplier_code} label={"Proveedor " + row.supplier_code} />
                    <p className="mt-1">{row.contracts} de {row.entity_total} contratos de la entidad ({percent.format(row.contracts / row.entity_total)}).</p>
                    {row.leading_modality && <p className="mt-1">Modalidad más frecuente del vínculo: {row.leading_modality}.</p>}
                    {isPublicCode(row.entity_code) && isPublicCode(row.supplier_code) && (
                      <Link prefetch={false} className="mt-2 inline-block underline" href={"/contratos?" + new URLSearchParams({
                        codigoEntidad: row.entity_code, proveedor: row.supplier_code,
                      })}>Consultar contratos del vínculo</Link>
                    )}
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2">No hay vínculos con dos o más contratos en el piloto.</p>}
          </section>
          <section aria-labelledby="proveedores-varias-entidades">
            <h3 id="proveedores-varias-entidades" className="font-semibold">Proveedores con varias entidades</h3>
            {data.suppliers.length ? (
              <ul className="mt-2 divide-y divide-slate-200">
                {data.suppliers.map((row) => (
                  <li key={row.supplier_code} className="py-3 text-sm">
                    <ProfileLink kind="proveedores" code={row.supplier_code} label={"Proveedor " + row.supplier_code} />
                    <p className="mt-1">{row.entities} entidades · {row.contracts} contratos en la muestra.</p>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2">No hay proveedores con varias entidades en el piloto.</p>}
          </section>
        </div>
      )}
    </section>
  );
}
