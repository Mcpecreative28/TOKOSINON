import "server-only";
import { Pool } from "pg";

const globalPool = globalThis as typeof globalThis & { tokosinonPool?: Pool };

export function getDbPool() {
  if (!process.env.DATABASE_URL) return null;
  globalPool.tokosinonPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000,
    statement_timeout: 5000,
    ssl: process.env.DATABASE_URL.includes("neon.tech") ? { rejectUnauthorized: false } : undefined
  });
  return globalPool.tokosinonPool;
}
