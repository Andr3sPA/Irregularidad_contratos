import { z } from "zod";

// A cutoff must be agreed with the published coverage and the cleanup procedure.
export const secopRetentionCutoff: string | null = null;

export class SecopRetentionError extends Error {}

export function assertSecopWindowRetained(from: string, cutoff: string | null) {
  if (cutoff === null) return;
  const parsed = z.iso.date().safeParse(cutoff);
  if (!parsed.success) throw new SecopRetentionError("El corte de retención debe ser una fecha válida en formato AAAA-MM-DD.");
  const earliest = parsed.data;
  if (from < earliest) {
    throw new SecopRetentionError(
      `Importación pausada: el alcance empieza el ${from}, antes del corte de retención ${earliest}. Usa una ventana vigente con su propio checkpoint.`,
    );
  }
}
