import { drizzle } from "drizzle-orm/vercel-postgres";
import { sql } from "@vercel/postgres";
import { config } from "dotenv";
import * as schema from "./schema";

// Load environment variables from either .env.local or env.local.
config({ path: ".env.local" });
config({ path: "env.local", override: false });

// Expose the typed Drizzle client with the schema registered for query helpers.
export const db = drizzle(sql, { schema });
