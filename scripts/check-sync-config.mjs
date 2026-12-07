const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl || databaseUrl.trim() === "") {
  console.log("::error::Falta el secreto DATABASE_URL; no se ejecutará la sincronización.");
  process.exitCode = 1;
}
