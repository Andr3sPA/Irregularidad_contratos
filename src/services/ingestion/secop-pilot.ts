import { sql } from "drizzle-orm";
import { connectDatabase } from "../../db/client.ts";
import { secopContracts, secopProcesses } from "../../db/schema/index.ts";
import { readMatchingProcesses, readPilotPage } from "../sources/secop.ts";

const batchSize = 100;
export const pilotLimit = 5000;

export async function importPilot(limit: number, apply: boolean) {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > pilotLimit) {
    throw new Error(`El límite debe estar entre 1 y ${pilotLimit}.`);
  }
  const db = apply ? connectDatabase() : undefined;
  const seen = new Set<string>();
  let cursor;
  let linked = 0;
  while (seen.size < limit) {
    const rows = await readPilotPage(Math.min(batchSize, limit - seen.size), cursor);
    if (!rows.length) break;
    const matches = await readMatchingProcesses(rows);
    const matchByContract = new Map(matches.map((row) => [row.id_contrato, row.id_del_proceso]));
    const processes = new Map(matches.map((row) => [row.id_del_proceso, {
      id: row.id_del_proceso,
      entityCode: row.codigo_entidad,
      reference: row.referencia_del_proceso,
      sourceUrl: row.urlproceso,
    }]));
    const contracts = rows.map((row) => {
      if (seen.has(row.id_contrato)) throw new Error("SECOP II repitió un contrato entre páginas.");
      seen.add(row.id_contrato);
      return {
        id: row.id_contrato,
        reference: row.referencia_del_contrato,
        sourceProcessReference: row.proceso_de_compra,
        processId: matchByContract.get(row.id_contrato) ?? null,
        entityCode: row.codigo_entidad,
        entityName: row.nombre_entidad,
        supplierCode: row.codigo_proveedor,
        department: row.departamento,
        municipality: row.ciudad,
        subject: row.objeto_del_contrato,
        status: row.estado_contrato,
        modality: row.modalidad_de_contratacion,
        category: row.codigo_de_categoria_principal,
        publishedValue: row.valor_del_contrato ?? null,
        signedAt: row.fecha_de_firma,
        sourceUpdatedAt: row.ultima_actualizacion ?? null,
        sourceUrl: row.urlproceso,
      };
    });
    if (db) {
      const contractWrite = db.insert(secopContracts).values(contracts).onConflictDoUpdate({
        target: secopContracts.id,
        set: {
          reference: sql`excluded.reference`,
          sourceProcessReference: sql`excluded.source_process_reference`,
          processId: sql`excluded.process_id`,
          entityCode: sql`excluded.entity_code`,
          entityName: sql`excluded.entity_name`,
          supplierCode: sql`excluded.supplier_code`,
          department: sql`excluded.department`,
          municipality: sql`excluded.municipality`,
          subject: sql`excluded.subject`,
          status: sql`excluded.status`,
          modality: sql`excluded.modality`,
          category: sql`excluded.category`,
          publishedValue: sql`excluded.published_value`,
          signedAt: sql`excluded.signed_at`,
          sourceUpdatedAt: sql`excluded.source_updated_at`,
          sourceUrl: sql`excluded.source_url`,
        },
      });
      if (processes.size) {
        const processWrite = db.insert(secopProcesses).values([...processes.values()]).onConflictDoUpdate({
          target: secopProcesses.id,
          set: {
            entityCode: sql`excluded.entity_code`,
            reference: sql`excluded.reference`,
            sourceUrl: sql`excluded.source_url`,
          },
        });
        await db.batch([processWrite, contractWrite]);
      } else {
        await contractWrite;
      }
    }
    linked += matches.length;
    const last = rows[rows.length - 1];
    cursor = { signedAt: last.fecha_de_firma, id: last.id_contrato };
  }
  return { read: seen.size, linked, cutoff: cursor?.signedAt ?? null, wrote: apply };
}
