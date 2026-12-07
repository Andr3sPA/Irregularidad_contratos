import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const scriptPath = fileURLToPath(new URL("../../scripts/check-sync-config.mjs", import.meta.url));

describe("preflight de sincronización", () => {
  it("falla con un error explícito cuando falta DATABASE_URL", () => {
    const env = { ...process.env };
    delete env.DATABASE_URL;

    const result = spawnSync(process.execPath, [scriptPath], { env, encoding: "utf8" });

    expect(result.status).toBe(1);
    expect(result.stdout).toContain("::error::");
    expect(result.stdout).toContain("DATABASE_URL");
  });

  it("rechaza DATABASE_URL en blanco", () => {
    const result = spawnSync(process.execPath, [scriptPath], {
      env: { ...process.env, DATABASE_URL: " \t " },
      encoding: "utf8",
    });

    expect(result.status).toBe(1);
    expect(result.stdout).toContain("DATABASE_URL");
  });

  it("acepta una URL configurada sin imprimir su valor", () => {
    const databaseUrl = "postgresql://sync-test.invalid/database";
    const result = spawnSync(process.execPath, [scriptPath], {
      env: { ...process.env, DATABASE_URL: databaseUrl },
      encoding: "utf8",
    });

    expect(result.status).toBe(0);
    expect(result.stdout).not.toContain(databaseUrl);
    expect(result.stderr).not.toContain(databaseUrl);
  });
});
