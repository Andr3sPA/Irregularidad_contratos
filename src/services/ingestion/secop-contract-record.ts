import { secopContracts } from "../../db/schema/index.ts";
import type { Contract, readMatchingProcesses } from "../sources/secop.ts";

export function mapPilotContract(
  row: Contract,
  processId: string | null,
): typeof secopContracts.$inferInsert {
  return {
    id: row.id_contrato,
    reference: row.referencia_del_contrato,
    sourceProcessReference: row.proceso_de_compra,
    processId,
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
}

export function mapPilotProcess(row: Awaited<ReturnType<typeof readMatchingProcesses>>[number]) {
  return {
    id: row.id_del_proceso,
    entityCode: row.codigo_entidad,
    reference: row.referencia_del_proceso,
    sourceUrl: row.urlproceso,
  };
}
