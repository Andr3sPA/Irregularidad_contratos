import { z } from "zod";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const territorialStorageSchema = z.object({
  department: z.string().trim().min(1).default("Distrito Capital de Bogotá"),
  from: z.string().regex(datePattern).default("2026-01-12"),
  until: z.string().regex(datePattern).default("2026-01-19"),
  expectedRows: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().positive()).optional(),
}).refine(({ from, until }) => from < until, {
  path: ["until"],
  message: "La fecha final debe ser posterior a la inicial.",
});

export type TerritorialStorageOptions = z.output<typeof territorialStorageSchema>;

export function resolveTerritorialStorageOptions(args: {
  department?: string;
  from?: string;
  until?: string;
  expectedRows?: string;
}): TerritorialStorageOptions {
  return territorialStorageSchema.parse({
    department: args.department,
    from: args.from,
    until: args.until,
    expectedRows: args.expectedRows,
  });
}

export function escapeSocrataString(value: string): string {
  return value.replaceAll("'", "''");
}
