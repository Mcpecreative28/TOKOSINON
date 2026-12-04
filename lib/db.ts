import "server-only";
import { Pool } from "pg";

const globalPool = globalThis as typeof globalThis & { tokosinonPool?: Pool };

export function getDbPool() {
  if (!process.env.DATABASE_URL) return null;
  const connection = new URL(process.env.DATABASE_URL);
  if (connection.hostname.endsWith(".neon.tech")) connection.searchParams.set("sslmode","verify-full");
  globalPool.tokosinonPool ??= new Pool({
    connectionString: connection.toString(),
    max: 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000,
    statement_timeout: 5000
  });
  return globalPool.tokosinonPool;
}
