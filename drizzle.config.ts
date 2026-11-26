import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { defineConfig } from "drizzle-kit";
import { readDatabaseEnvironment } from "./src/config/environment.ts";

if (existsSync(".env")) loadEnvFile(".env");

const env = readDatabaseEnvironment();
const url = env.DATABASE_URL_UNPOOLED ?? env.DATABASE_URL;

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  ...(url ? { dbCredentials: { url } } : {}),
});
