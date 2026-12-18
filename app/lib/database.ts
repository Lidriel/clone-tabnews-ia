import { Pool, type QueryResultRow } from "pg";

const globalForDatabase = globalThis as unknown as { pool?: Pool };

const pool =
  globalForDatabase.pool ??
  new Pool({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.pool = pool;
}

export function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  values?: unknown[],
) {
  return pool.query<T>(text, values);
}
