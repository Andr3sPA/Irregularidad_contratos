import { describe, expect, it } from "vitest";
import { readDatabaseEnvironment, requireDatabaseUrl } from "../../src/config/environment";

describe("configuración de PostgreSQL", () => {
  it("permite arrancar sin credenciales", () => {
    expect(readDatabaseEnvironment({ DATABASE_URL: " " }).DATABASE_URL).toBeUndefined();
  });

  it("acepta PostgreSQL y conserva la URL en el servidor", () => {
    const url = "postgresql://localhost:5432/contratos";
    expect(readDatabaseEnvironment({ DATABASE_URL: url }).DATABASE_URL).toBe(url);
  });

  it("informa del nombre de la variable sin revelar su contenido", () => {
    const invalid = "https://valor-privado.invalid";
    expect(() => readDatabaseEnvironment({ DATABASE_URL: invalid }))
      .toThrow(/^Configuración PostgreSQL inválida: DATABASE_URL\.$/);
  });
});

it("valida el entorno público sin depender de la variable de migraciones", () => {
  const url = "postgresql://localhost:5432/contratos";
  expect(requireDatabaseUrl({ DATABASE_URL: url, DATABASE_URL_UNPOOLED: "inválida" })).toBe(url);
  expect(() => requireDatabaseUrl({})).toThrow("Configura DATABASE_URL");
});
