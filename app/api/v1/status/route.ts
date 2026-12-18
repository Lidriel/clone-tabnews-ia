import { query } from "@/app/lib/database";

export const dynamic = "force-dynamic";

type StatusRow = {
  updated_at: Date;
  version: string;
  max_connections: number;
  opened_connections: number;
};

export async function GET() {
  const result = await query<StatusRow>(`
    SELECT
      now() AS updated_at,
      version() AS version,
      (SELECT setting::int FROM pg_settings WHERE name = 'max_connections') AS max_connections,
      (
        SELECT count(*)::int
        FROM pg_stat_activity
        WHERE datname = current_database()
      ) AS opened_connections
  `);

  const row = result.rows[0];

  return Response.json({
    updated_at: row.updated_at,
    dependencies: {
      database: {
        // Propositalmente errada para validar o CI.
        version: "Banco Errado 0.0",
        max_connections: row.max_connections,
        opened_connections: row.opened_connections,
      },
    },
  });
}
