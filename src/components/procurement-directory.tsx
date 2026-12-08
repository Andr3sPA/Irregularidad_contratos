import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/ui/page-heading";
import { dateLabel, isPublicCode } from "@/lib/public-contract";
import { directoryPageSize, readDirectory, readProfile, type DirectoryKind } from "@/repositories/profiles";

export type RouteQuery = Promise<Record<string, string | string[] | undefined>>;

export async function ProcurementDirectory({ kind, searchParams }: { kind: DirectoryKind; searchParams: RouteQuery }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const cursor = typeof params.cursor === "string" ? params.cursor : "";
  const entities = kind === "entidades";
  const title = entities ? "Entidades" : "Proveedores";
  const validQuery = q.length <= 120 && !Array.isArray(params.q);
  const validCursor = (!cursor || isPublicCode(cursor)) && !Array.isArray(params.cursor);
  const valid = validQuery && validCursor;
  const first = validQuery && (cursor || !validCursor) ? "/" + kind + (q ? "?" + new URLSearchParams({ q }) : "") : null;
  let rows: Awaited<ReturnType<typeof readDirectory>> | undefined;
  if (valid) {
    try { rows = await readDirectory(kind, q, cursor); } catch { /* Permite volver a consultar. */ }
  }
  const page = rows?.slice(0, directoryPageSize);
  const last = page?.at(-1)?.code;
  const next = rows && rows.length > directoryPageSize && last && isPublicCode(last)
    ? "/" + kind + "?" + new URLSearchParams({ q, cursor: last }).toString()
    : null;

  return (
    <>
      <PageHeading title={title}>{entities ? "Entidades que aparecen en los contratos del piloto SECOP II." : "Proveedores identificados por código SECOP en la muestra de SECOP II."}</PageHeading>
      <form action={"/" + kind} className="mb-6 flex flex-wrap items-end gap-3 rounded border border-slate-300 bg-white p-4">
        <label className="block font-semibold">{entities ? "Nombre de entidad o código SECOP" : "Código SECOP"}
          <input name="q" defaultValue={q.length <= 120 ? q : ""} maxLength={120} className="mt-1 block w-full rounded border border-slate-400 p-2" />
        </label>
        <button type="submit" className="rounded bg-teal-800 px-4 py-2 font-semibold text-white">Buscar</button>
        {q && <Link href={"/" + kind} prefetch={false} className="py-2 underline">Limpiar búsqueda</Link>}
      </form>
      {!valid && <p role="alert">{validQuery ? "El cursor de esta página no es válido." : "Revisa la búsqueda para continuar."}</p>}
      {valid && !rows && <p role="status">El directorio no está disponible en este momento.</p>}
      {page?.length === 0 && <p role="status">No hay resultados en la muestra.</p>}
      {page && page.length > 0 && (
        <ul aria-label={title + " del piloto"} className="divide-y divide-slate-200 rounded border border-slate-300 bg-white">
          {page.map((entry) => (
            <li key={entry.code} className="p-4">
              {entry.code && isPublicCode(entry.code) ? (
                <Link prefetch={false} className="break-words font-semibold underline" href={`/${kind}/${encodeURIComponent(entry.code)}`}>{entry.name || entry.code}</Link>
              ) : <span>Identificador no disponible</span>}
              <p className="mt-1 text-sm text-slate-700">Contratos en la muestra: {entry.total}</p>
            </li>
          ))}
        </ul>
      )}
      {(first || next) && (
        <nav aria-label="Paginación del directorio" className="mt-6 flex flex-wrap gap-4">
          {first && <Link prefetch={false} className="underline" href={first}>Volver a la primera página</Link>}
          {next && <Link prefetch={false} className="underline" href={next}>Siguiente página</Link>}
        </nav>
      )}
    </>
  );
}

export async function ProcurementProfile({ kind, id }: { kind: DirectoryKind; id: string }) {
  if (!isPublicCode(id)) notFound();
  const entities = kind === "entidades";
  let profile: Awaited<ReturnType<typeof readProfile>> | undefined;
  try { profile = await readProfile(kind, id); } catch { /* Conserva enlace de retorno. */ }
  if (profile && !profile.summary.total) notFound();

  return (
    <>
      <Link href={"/" + kind} className="mb-5 inline-block underline">Volver al directorio</Link>
      <PageHeading title={profile?.summary.name || (entities ? "Entidad " : "Proveedor ") + id}>
        Código SECOP {id} · Muestra de SECOP II.
      </PageHeading>
      {!profile ? <p role="status">El perfil no está disponible en este momento.</p> : (
        <>
          <p className="mb-5">Sede de las entidades: {profile.summary.departments.join(", ")}. Contratos en la muestra: {profile.summary.total}. {profile.summary.first && profile.summary.last
            ? `Firmas del ${dateLabel(profile.summary.first)} al ${dateLabel(profile.summary.last)}.` : ""}</p>
          <div className="mb-8 grid gap-5 lg:grid-cols-2">
            <section aria-labelledby="perfil-modalidades" className="border-t-2 border-stone-700 bg-white p-4">
              <h2 id="perfil-modalidades" className="font-semibold">Modalidades en la muestra</h2>
              <ul className="mt-2 divide-y divide-stone-200 text-sm">
                {profile.modalities.map(({ label, total }) => (
                  <li key={label ?? ""} className="flex justify-between gap-3 py-2">
                    <span>{label || "Sin modalidad registrada"}</span><strong>{total}</strong>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="perfil-contrapartes" className="border-t-2 border-stone-700 bg-white p-4">
              <h2 id="perfil-contrapartes" className="font-semibold">{entities ? "Proveedores con más contratos" : "Entidades con más contratos"}</h2>
              <p className="mt-1 text-sm text-stone-700">Hasta cinco contrapartes en este perfil; proporción sobre todos sus contratos cargados.</p>
              {profile.peers.length === 0 && <p className="mt-2 text-sm">Sin códigos de contraparte disponibles.</p>}
              <ul className="mt-2 divide-y divide-stone-200 text-sm">
                {profile.peers.map(({ code, label, total }) => (
                  <li key={code} className="flex flex-wrap justify-between gap-2 py-2">
                    {code && isPublicCode(code) ? <Link className="break-all underline" href={`/${entities ? "proveedores" : "entidades"}/${encodeURIComponent(code)}`}>{label || code}</Link> : <span>{label || code}</span>}
                    <strong>{total} de {profile.summary.total}</strong>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <Link className="mb-5 inline-block font-semibold underline" href={"/contratos?" + new URLSearchParams({ [entities ? "codigoEntidad" : "proveedor"]: id }).toString()}>Consultar todos los contratos de este perfil</Link>
          <section aria-labelledby="recientes">
            <h2 id="recientes" className="mb-3 text-xl font-semibold">Contratos recientes</h2>
            <ul className="divide-y divide-slate-200 rounded border border-slate-300 bg-white">
              {profile.records.map((record) => (
                <li key={record.id} className="p-4">
                  <Link prefetch={false} href={"/contratos/" + encodeURIComponent(record.id)} className="break-words font-semibold underline">{record.reference || record.id}</Link>
                  <p className="mt-1 text-sm">{dateLabel(record.signedAt)}{!entities && record.entity ? " · " + record.entity : ""}</p>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}
