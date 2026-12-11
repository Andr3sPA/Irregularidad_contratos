import { z } from "zod";
import { pilotScopeName, resolvePilotScope } from "../services/sources/secop-scope.ts";

const defaultScope = resolvePilotScope("bogota");

const territorialStorageSchema = z.object({
  department: z.string().trim().min(1).default(defaultScope.department),
  from: z.iso.date().default(defaultScope.from),
  until: z.iso.date().default(defaultScope.until),
  expectedRows: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().positive()).optional(),
}).refine(({ from, until }) => from < until, {
  path: ["until"],
  message: "La fecha final debe ser posterior a la inicial.",
});

export type TerritorialStorageOptions = z.output<typeof territorialStorageSchema>;

export function resolveTerritorialStorageOptions(args: {
  scope?: string;
  department?: string;
  from?: string;
  until?: string;
  expectedRows?: string;
}): TerritorialStorageOptions {
  if (args.scope === undefined) return territorialStorageSchema.parse(args);
  if (args.department !== undefined) {
    throw new Error("Usa --scope sin --department.");
  }
  if ((args.from === undefined) !== (args.until === undefined)) {
    throw new Error("Indica --from y --until juntos para acotar el alcance.");
  }
  const name = pilotScopeName.safeParse(args.scope);
  if (!name.success) throw new Error("Valores válidos para --scope: " + pilotScopeName.options.join(", ") + ".");
  const scope = resolvePilotScope(name.data);
  const options = territorialStorageSchema.parse({
    department: scope.department,
    from: args.from ?? scope.from,
    until: args.until ?? scope.until,
    expectedRows: args.expectedRows,
  });
  if (options.from < scope.from || options.until > scope.until) {
    throw new Error(`La ventana debe estar dentro del alcance: ${scope.from} a ${scope.until} (fin excluido).`);
  }
  return options;
}

export function escapeSocrataString(value: string): string {
  return value.replaceAll("'", "''");
}
