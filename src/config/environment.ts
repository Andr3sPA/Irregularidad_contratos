import { z } from "zod";

const optionalValue = z.preprocess(
  (value) => typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().min(1).optional(),
);

const databaseUrl = optionalValue.refine((value) => {
  if (value === undefined) return true;

  try {
    const url = new URL(value);
    return ["postgres:", "postgresql:"].includes(url.protocol)
      && Boolean(url.hostname && url.pathname.length > 1);
  } catch {
    return false;
  }
});

const databaseEnvironment = z.object({
  DATABASE_URL: databaseUrl,
  DATABASE_URL_UNPOOLED: databaseUrl,
});

export function readDatabaseEnvironment(values: Record<string, string | undefined> = process.env) {
  const parsed = databaseEnvironment.safeParse(values);
  if (!parsed.success) {
    const names = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Configuración PostgreSQL inválida: ${names}.`);
  }
  return parsed.data;
}

export function requireDatabaseUrl(values: Record<string, string | undefined> = process.env) {
  const { DATABASE_URL: url } = readDatabaseEnvironment({ DATABASE_URL: values.DATABASE_URL });
  if (!url) throw new Error("Configura DATABASE_URL para conectar PostgreSQL.");
  return url;
}
