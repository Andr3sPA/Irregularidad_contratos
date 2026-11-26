import { drizzle } from "drizzle-orm/neon-http";
import { requireDatabaseUrl } from "../config/environment.ts";

export function connectDatabase() {
  return drizzle(requireDatabaseUrl());
}
