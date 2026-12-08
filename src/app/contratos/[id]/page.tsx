import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/ui/page-heading";
import { contractPageLink, parseContractSearch } from "@/lib/contract-search";
import { amountLabel, dateLabel, isPublicCode, safeSource } from "@/lib/public-contract";
import { cacheSanctionsLookup } from "@/lib/public-evidence-cache";
import { readContract } from "@/repositories/profiles";
import { readSanctionsForContract, type Sanction } from "@/services/sources/secop";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const readCachedSanctions = cacheSanctionsLookup(readSanctionsForContract);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: isPublicCode(id) ? "Contrato " + id : "Contrato" };
}

export default async function ContractDetail({ params, searchParams }: Props) {
  const { id } = await params;
  if (!isPublicCode(id)) notFound();
  const query = await searchParams;
  const search = parseContractSearch(query);
  const backHref = search.success && Object.keys(query).length ? contractPageLink(search.data, search.data.cursor) : "/contratos";
  let detail: Awaited<ReturnType<typeof readContract>> | undefined;
  try { detail = await readContract(id); } catch { /* Mantiene disponible el retorno al buscador. */ }
  if (detail && !detail.contract) notFound();
  const record = detail?.contract;
  let sanctions: Sanction[] = [];
  let sanctionsUnavailable = false;
  if (record) {
    try { sanctions = await readCachedSanctions(id); } catch { sanctionsUnavailable = true; }
  }
  const source = record && safeSource(record.sourceUrl);
  const documents = new URL("https://www.datos.gov.co/resource/dmgg-8hin.json");
  documents.search = new URLSearchParams({
    $where: "n_mero_de_contrato = '" + id + "'",
    $select: "id_documento,nombre_archivo,fecha_carga,url_descarga_documento",
    $limit: "100",
  }).toString();

  return (
    <>
      <Link prefetch={false} href={backHref} className="mb-5 inline-block underline">Volver al buscador</Link>
      <PageHeading title={record?.reference || id}>Contrato {id} · SECOP II{record ? ` · ${record.department}` : ""}.</PageHeading>
      {!record || !detail ? <p role="status">El contrato no está disponible en este momento.</p> : (
        <>
          <dl className="mb-8 grid gap-4 rounded border border-slate-300 bg-white p-5 sm:grid-cols-2">
            <div><dt className="font-semibold">Entidad</dt><dd>{isPublicCode(record.entityCode) ? (
              <Link href={"/entidades/" + encodeURIComponent(record.entityCode)} className="underline">{record.entity || record.entityCode}</Link>
            ) : record.entity || "No disponible"}</dd></div>
            <div><dt className="font-semibold">Proveedor</dt><dd>{record.supplierCode && isPublicCode(record.supplierCode) ? (
              <Link href={"/proveedores/" + encodeURIComponent(record.supplierCode)} className="underline">{record.supplierCode}</Link>
            ) : "No disponible"}</dd></div>
            <div><dt className="font-semibold">Sede de la entidad</dt><dd>{[record.municipality, record.department].filter(Boolean).join(", ")}</dd></div>
            <div><dt className="font-semibold">Valor reportado</dt><dd>{record.publishedValue === null ? "No disponible" : amountLabel(record.publishedValue)}</dd></div>
            <div><dt className="font-semibold">Firma</dt><dd>{dateLabel(record.signedAt)}</dd></div>
            <div><dt className="font-semibold">Actualización reportada</dt><dd>{record.updatedAt ? dateLabel(record.updatedAt) : "No disponible"}</dd></div>
            <div><dt className="font-semibold">Estado</dt><dd>{record.status || "No disponible"}</dd></div>
            <div><dt className="font-semibold">Modalidad</dt><dd>{record.modality || "No disponible"}</dd></div>
            <div><dt className="font-semibold">Categoría UNSPSC</dt><dd>{record.category || "No disponible"}</dd></div>
            <div className="sm:col-span-2"><dt className="font-semibold">Objeto contractual</dt><dd className="break-words">{record.subject || "No disponible"}</dd></div>
          </dl>
          <a className="mb-8 inline-block underline" href={"/contratos/descargar?" + new URLSearchParams({ idContrato: id })}>
            Descargar este contrato (CSV)
          </a>
          <section className="mb-8" aria-labelledby="fuentes-contrato">
            <h2 id="fuentes-contrato" className="mb-2 text-xl font-semibold">Fuentes oficiales</h2>
            <ul className="space-y-2">
              {source && <li><a href={source} className="underline">Ver proceso oficial</a></li>}
              <li><a href={documents.href} className="underline">Consultar índice oficial de documentos (JSON)</a></li>
            </ul>
          </section>
          <section className="mb-8" aria-labelledby="modificaciones">
            <h2 id="modificaciones" className="mb-2 text-xl font-semibold">Modificaciones en la muestra</h2>
            {detail.modifications.length ? (
              <>
                <p className="mb-2">Hasta diez modificaciones, con las más recientes primero.</p>
                <ul className="list-disc pl-5">
                  {detail.modifications.map((item) => <li key={item.id}>{item.kind || "Tipo no disponible"} · {item.date ? dateLabel(item.date) : "Fecha no disponible"}</li>)}
                </ul>
              </>
            ) : <p>Sin registros de modificación en la evidencia cargada.</p>}
          </section>
          <section className="mb-8" aria-labelledby="multas-sanciones">
            <h2 id="multas-sanciones" className="mb-2 text-xl font-semibold">Multas y sanciones reportadas</h2>
            <p className="mb-2">Registro público oficial de SECOP II. No equivale a una sentencia ni confirma firmeza jurídica.</p>
            {sanctionsUnavailable ? (
              <p role="status">No fue posible consultar el registro complementario en este momento.</p>
            ) : sanctions.length ? (
              <ul className="list-disc space-y-2 pl-5">
                {sanctions.map((item, index) => (
                  <li key={`${item.fecha_carga || "sin-carga"}-${item.numero_de_version || index}`}>
                    {item.tipo_de_sancion || "Tipo no disponible"} · {item.fecha_evento ? dateLabel(item.fecha_evento) : "Fecha no disponible"} ·
                    {" "}{item.estado || "Estado no disponible"} · Versión {item.numero_de_version || "no disponible"}
                    {item.numero_de_acto ? ` · Acto: ${item.numero_de_acto}` : ""}
                  </li>
                ))}
              </ul>
            ) : <p>El conjunto público no reporta registros vinculados a este contrato.</p>}
            <p className="mt-2">
              <a
                className="underline"
                href="https://www.datos.gov.co/d/it5q-hg94"
              >
                Consultar el conjunto oficial de multas y sanciones
              </a>
            </p>
          </section>
          <section aria-labelledby="ejecucion">
            <h2 id="ejecucion" className="mb-2 text-xl font-semibold">Ejecución en la muestra</h2>
            {detail.execution.length ? (
              <>
                <p className="mb-2">Hasta diez registros de ejecución, con los más recientes primero.</p>
                <ul className="list-disc space-y-2 pl-5">
                  {detail.execution.map((item) => (
                    <li key={item.id}>{item.kind || "Tipo no disponible"} · {item.date ? dateLabel(item.date) : "Fecha no disponible"} · Avance reportado {item.reported ?? "no disponible"} · Esperado {item.expected ?? "no disponible"}</li>
                  ))}
                </ul>
              </>
            ) : <p>Sin registros de ejecución en la evidencia cargada.</p>}
          </section>
        </>
      )}
    </>
  );
}
