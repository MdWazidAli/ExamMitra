import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import * as schema from "./schema"

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Add it to your .env file.")
}

const globalForDb = globalThis as unknown as {
  pool?: Pool
}

export const pool =
  globalForDb.pool ??
  new Pool({
    connectionString,
    max: 5,
  })

if (process.env.NODE_ENV !== "production") {
  globalForDb.pool = pool
}

export const db = drizzle(pool, { schema })
