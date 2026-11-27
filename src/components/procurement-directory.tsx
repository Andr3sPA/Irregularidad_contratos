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
  const valid = q.length <= 120 && (!cursor || isPublicCode(cursor)) && !Array.isArray(params.q) && !Array.isArray(params.cursor);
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
      <PageHeading title={title}>{entities ? "Entidades que aparecen en los contratos del piloto SECOP II." : "Proveedores identificados por código SECOP en el piloto de Antioquia."}</PageHeading>
      <form action={"/" + kind} className="mb-6 flex flex-wrap items-end gap-3 rounded border border-slate-300 bg-white p-4">
        <label className="block font-semibold">{entities ? "Nombre de entidad o código SECOP" : "Código SECOP"}
          <input name="q" defaultValue={q.length <= 120 ? q : ""} maxLength={120} className="mt-1 block w-full rounded border border-slate-400 p-2" />
        </label>
        <button type="submit" className="rounded bg-teal-800 px-4 py-2 font-semibold text-white">Buscar</button>
      </form>
      {!valid && <p role="alert">Revisa la búsqueda o vuelve a la primera página.</p>}
      {valid && !rows && <p role="status">El directorio no está disponible en este momento.</p>}
      {page?.length === 0 && <p role="status">No hay resultados en la muestra.</p>}
      {page && page.length > 0 && (
        <ul aria-label={title + " del piloto"} className="divide-y divide-slate-200 rounded border border-slate-300 bg-white">
          {page.map((entry) => (
            <li key={entry.code} className="p-4">
              {entry.code && isPublicCode(entry.code) ? (
                <Link className="break-words font-semibold underline" href={`/${kind}/${encodeURIComponent(entry.code)}`}>{entry.name || entry.code}</Link>
              ) : <span>Identificador no disponible</span>}
              <p className="mt-1 text-sm text-slate-700">Contratos en la muestra: {entry.total}</p>
            </li>
          ))}
        </ul>
      )}
      {next && <Link className="mt-6 inline-block underline" href={next}>Siguiente página</Link>}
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
        Código SECOP {id} · Cobertura parcial del piloto en Antioquia.
      </PageHeading>
      {!profile ? <p role="status">El perfil no está disponible en este momento.</p> : (
        <>
          <p className="mb-5">Contratos en la muestra: {profile.summary.total}. {profile.summary.first && profile.summary.last
            ? `Firmas del ${dateLabel(profile.summary.first)} al ${dateLabel(profile.summary.last)}.` : ""}</p>
          <section aria-labelledby="recientes">
            <h2 id="recientes" className="mb-3 text-xl font-semibold">Contratos recientes</h2>
            <ul className="divide-y divide-slate-200 rounded border border-slate-300 bg-white">
              {profile.records.map((record) => (
                <li key={record.id} className="p-4">
                  <Link href={"/contratos/" + encodeURIComponent(record.id)} className="break-words font-semibold underline">{record.reference || record.id}</Link>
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
