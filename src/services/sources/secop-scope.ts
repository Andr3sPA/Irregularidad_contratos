import { z } from "zod";

export const pilotLimit = 5000;

const scopes = {
  antioquia: {
    checkpoint: "secop-ii-antioquia-2026-01-v1",
    department: "Antioquia",
    from: "2026-01-01",
    until: "2026-02-01",
  },
  caldas: {
    checkpoint: "secop-ii-caldas-2026-01-12_2026-01-19-v1",
    department: "Caldas",
    from: "2026-01-12",
    until: "2026-01-19",
  },
  quindio: {
    checkpoint: "secop-ii-quindio-2026-01-12_2026-01-19-v1",
    department: "Quindío",
    from: "2026-01-12",
    until: "2026-01-19",
  },
  risaralda: {
    checkpoint: "secop-ii-risaralda-2026-01-12_2026-01-19-v1",
    department: "Risaralda",
    from: "2026-01-12",
    until: "2026-01-19",
  },
  bogota: {
    checkpoint: "secop-ii-bogota-2026-01-12_2026-01-19-v1",
    department: "Distrito Capital de Bogotá",
    from: "2026-01-12",
    until: "2026-01-19",
    previewOnly: true,
  },
  valle: {
    checkpoint: "secop-ii-valle-2026-01-12_2026-01-19-v1",
    department: "Valle del Cauca",
    from: "2026-01-12",
    until: "2026-01-19",
    previewOnly: true,
  },
  atlantico: {
    checkpoint: "secop-ii-atlantico-2026-01-12_2026-01-19-v1",
    department: "Atlántico",
    from: "2026-01-12",
    until: "2026-01-19",
    previewOnly: true,
  },
  cundinamarca: {
    checkpoint: "secop-ii-cundinamarca-2026-01-12_2026-01-19-v1",
    department: "Cundinamarca",
    from: "2026-01-12",
    until: "2026-01-19",
    previewOnly: true,
  },
  santander: {
    checkpoint: "secop-ii-santander-2026-01-12_2026-01-19-v1",
    department: "Santander",
    from: "2026-01-12",
    until: "2026-01-19",
    previewOnly: true,
  },
} as const;

export const pilotScopeName = z.enum(Object.keys(scopes) as (keyof typeof scopes)[]);
export type PilotScopeName = z.infer<typeof pilotScopeName>;

export function resolvePilotScope(name: PilotScopeName) {
  return scopes[pilotScopeName.parse(name)];
}

export function resolvePilotScopeWindow(
  scope: ReturnType<typeof resolvePilotScope>,
  dates: { from?: string; until?: string },
) {
  if (dates.from === undefined && dates.until === undefined) {
    return { from: scope.from, until: scope.until };
  }
  if (dates.from === undefined || dates.until === undefined) {
    throw new Error("Indica --from y --until juntos para acotar el alcance.");
  }
  const { from, until } = z.object({ from: z.iso.date(), until: z.iso.date() }).parse(dates);
  if (from >= until) throw new Error("La fecha final debe ser posterior a la inicial.");
  if (from < scope.from || until > scope.until) {
    throw new Error(`La ventana debe estar dentro del alcance: ${scope.from} a ${scope.until} (fin excluido).`);
  }
  return { from, until };
}

export class PilotScopeWriteError extends Error {}

export function assertPilotScopeWritable(scope: ReturnType<typeof resolvePilotScope>) {
  if ("previewOnly" in scope) {
    throw new PilotScopeWriteError(`El alcance ${scope.department} está disponible solo para evaluación de lectura.`);
  }
}
