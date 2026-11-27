import { eq, sql } from "drizzle-orm";
import { connectDatabase } from "../../db/client.ts";
import { secopPilotCheckpoint } from "../../db/schema/index.ts";
import type { PilotCursor } from "../sources/secop.ts";

type Database = ReturnType<typeof connectDatabase>;
type Checkpoint = typeof secopPilotCheckpoint.$inferSelect;
const scope = "secop-ii-antioquia-2026-01-v1";

export async function getCheckpoint(db: Database, restart: boolean) {
  await db.insert(secopPilotCheckpoint).values({ scope }).onConflictDoNothing();
  if (restart) {
    const [row] = await db.update(secopPilotCheckpoint).set({
      revision: sql`${secopPilotCheckpoint.revision} + 1`, rowsRead: 0, rowsLinked: 0,
      signedAt: null, contractId: null, exhausted: false,
    }).where(eq(secopPilotCheckpoint.scope, scope)).returning();
    return row;
  }
  const [row] = await db.select().from(secopPilotCheckpoint).where(eq(secopPilotCheckpoint.scope, scope));
  return row;
}

export function advanceCheckpoint(db: Database, previous: Checkpoint, cursor: PilotCursor | undefined, read: number, linked: number, exhausted = false) {
  // A zero-row compare-and-swap aborts the whole batch before any data can be written.
  return db.execute(sql`
    with advanced as (
      update ${secopPilotCheckpoint}
      set revision = revision + 1, rows_read = ${previous.rowsRead + read},
          rows_linked = ${previous.rowsLinked + linked}, signed_at = ${cursor?.signedAt ?? null},
          contract_id = ${cursor?.id ?? null}, exhausted = ${exhausted}
      where scope = ${scope} and revision = ${previous.revision}
      returning 1
    )
    select 1 / count(*)::int as checkpoint_updated from advanced
  `);
}
