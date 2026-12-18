import { query } from "@/app/lib/database";

export const dynamic = "force-dynamic";

type StatusRow = {
  updated_at: Date;
  version: string;
  max_connections: number;
  opened_connections: number;
};

const responseHeaders = { "Cache-Control": "no-store" };

export async function GET() {
  try {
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

    if (!row) {
      throw new Error("Status query returned no rows");
    }

    return Response.json(
      {
        updated_at: row.updated_at.toISOString(),
        dependencies: {
          database: {
            version: row.version,
            max_connections: row.max_connections,
            opened_connections: row.opened_connections,
          },
        },
      },
      { status: 200, headers: responseHeaders },
    );
  } catch (error) {
    console.error(
      "[api/v1/status] database unavailable:",
      error instanceof Error ? error.message : "unknown error",
    );

    return Response.json(
      { error: "database_unavailable" },
      { status: 503, headers: responseHeaders },
    );
  }
}
