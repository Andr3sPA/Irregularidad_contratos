import { parseArgs } from "node:util";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { connectDatabase } from "../src/db/client.ts";
import { contractSource, querySecop } from "../src/services/sources/secop.ts";
import { pilotScopeName, resolvePilotScope } from "../src/services/sources/secop-scope.ts";

const sourceCount = z.tuple([z.object({ total: z.string().regex(/^\d+$/) })]);

type ScopeSnapshot = {
  stored: string;
  first: string | null;
  last: string | null;
  read: number | null;
  exhausted: boolean | null;
  revision: number | null;
  linked: number | null;
  cursor_signature: string | null;
  cursor_contract: string | null;
};

try {
  const { values } = parseArgs({
    options: { scope: { type: "string", default: "antioquia" }, "require-complete": { type: "boolean" }, json: { type: "boolean" } },
  });
  const scope = resolvePilotScope(pilotScopeName.parse(values.scope));
  const db = connectDatabase();
  const [upstream, local] = await Promise.all([
    querySecop(contractSource, {
      $select: "count(*) as total",
      $where: `departamento = '${scope.department}' AND fecha_de_firma >= '${scope.from}T00:00:00' AND fecha_de_firma < '${scope.until}T00:00:00'`,
    }),
    db.execute<ScopeSnapshot>(sql`
      select report.*, c.rows_read as read, c.exhausted, c.revision, c.rows_linked as linked,
        c.signed_at as cursor_signature, c.contract_id as cursor_contract
      from (
        select count(*)::text as stored, min(signed_at)::text as first, max(signed_at)::text as last
        from secop_ii_contracts
        where department = ${scope.department} and signed_at >= ${scope.from}::date and signed_at < ${scope.until}::date
      ) as report
      left join secop_ii_pilot_checkpoint c on c.scope = ${scope.checkpoint}
    `),
  ]);
  const [{ total }] = sourceCount.parse(upstream);
  const [snapshot] = local.rows;
  const pending: string[] = [];
  if (snapshot.read === null) pending.push("Falta el checkpoint de la ventana.");
  else {
    if (!snapshot.exhausted) pending.push("El checkpoint aún no llegó al final de la ventana.");
    if (String(snapshot.read) !== total) pending.push("El recuento del checkpoint difiere del recuento de origen.");
  }
  if (snapshot.stored !== total) pending.push("El recuento local difiere del recuento de origen.");
  const complete = pending.length === 0;

  const report = {
    departamento: scope.department,
    desde: scope.from,
    finExcluyente: scope.until,
    filasFuente: total,
    contratosLocales: snapshot.stored,
    primeraFirmaLocal: snapshot.first,
    ultimaFirmaLocal: snapshot.last,
    diferenciaLocalRespectoFuente: (BigInt(snapshot.stored) - BigInt(total)).toString(),
    filasCheckpoint: snapshot.read,
    ventanaAgotada: snapshot.exhausted,
    checkpoint: snapshot.revision === null ? null : {
      revision: snapshot.revision,
      filasVinculadas: snapshot.linked,
      ultimaFirma: snapshot.cursor_signature,
      ultimoContrato: snapshot.cursor_contract,
    },
    conciliado: complete,
    pendientes: pending,
  };
  console.log(values.json ? JSON.stringify(report) : report);
  if (values["require-complete"] && !complete) {
    console.error("La ventana aún no está conciliada con la fuente y el checkpoint.");
    process.exitCode = 1;
  }
} catch {
  console.error("No se pudo conciliar SECOP II. Verifica --scope, la conectividad y el permiso de lectura del checkpoint.");
  process.exitCode = 1;
}
