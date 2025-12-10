import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Load environment variables from either .env.local (Next default) or env.local (current file).
config({ path: ".env.local" });
config({ path: "env.local", override: false });

const databaseUrl = process.env.POSTGRES_URL;

if (!databaseUrl) {
  throw new Error(
    "POSTGRES_URL is missing. Add it to .env.local or env.local before running Drizzle.",
  );
}

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
});
