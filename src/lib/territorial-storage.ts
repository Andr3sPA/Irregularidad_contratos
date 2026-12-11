import { z } from "zod";
import { pilotScopeName, resolvePilotScope, resolvePilotScopeWindow } from "../services/sources/secop-scope.ts";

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
  const name = pilotScopeName.safeParse(args.scope);
  if (!name.success) throw new Error("Valores válidos para --scope: " + pilotScopeName.options.join(", ") + ".");
  const scope = resolvePilotScope(name.data);
  return territorialStorageSchema.parse({
    department: scope.department,
    ...resolvePilotScopeWindow(scope, args),
    expectedRows: args.expectedRows,
  });
}

export function escapeSocrataString(value: string): string {
  return value.replaceAll("'", "''");
}
