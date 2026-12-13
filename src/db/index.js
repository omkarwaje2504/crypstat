import "server-only";
import { neon, Pool } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleWs } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Add it to .env.local");
}

/** Stateless HTTP client: use for ordinary reads and single-statement writes. */
export const db = drizzleHttp({ client: neon(process.env.DATABASE_URL), schema });

/**
 * Runs `fn` inside a real interactive Postgres transaction (needed for
 * SELECT ... FOR UPDATE when moving money). A WebSocket pool is opened for the
 * duration of the call and closed afterwards, which is safe on serverless hosts.
 */
export async function withTransaction(fn) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const txDb = drizzleWs({ client: pool, schema });
    return await txDb.transaction(fn);
  } finally {
    await pool.end();
  }
}

export { schema };
