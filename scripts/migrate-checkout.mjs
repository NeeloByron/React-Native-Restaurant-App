import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is missing. Load it from your local environment file first.");
  process.exit(1);
}

const migration = await readFile(
  new URL("../database/migrations/0003_checkout.sql", import.meta.url),
  "utf8",
);
const sql = neon(databaseUrl);
for (const statement of migration.split(";").map((part) => part.trim()).filter(Boolean)) {
  await sql.query(statement);
}
console.log("Checkout columns are ready.");
