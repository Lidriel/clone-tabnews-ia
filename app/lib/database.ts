import { Pool, type PoolConfig, type QueryResultRow } from "pg";

const globalForDatabase = globalThis as unknown as { pool?: Pool };

function getSslConfig(): PoolConfig["ssl"] {
  if (process.env.POSTGRES_SSL === "true") {
    return { rejectUnauthorized: true };
  }

  if (process.env.POSTGRES_SSL === "false") {
    return false;
  }

  return undefined;
}

function getPoolConfig(): PoolConfig {
  const ssl = getSslConfig();

  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ...(ssl === undefined ? {} : { ssl }),
    };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    ...(ssl === undefined ? {} : { ssl }),
  };
}

const pool = globalForDatabase.pool ?? new Pool(getPoolConfig());

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.pool = pool;
}

export function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  values?: unknown[],
) {
  return pool.query<T>(text, values);
}
