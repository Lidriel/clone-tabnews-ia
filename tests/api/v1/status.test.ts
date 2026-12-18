import { describe, expect, it } from "vitest";
import { BASE_URL } from "../../config";

describe("GET /api/v1/status", () => {
  it("retorna a data atual e as informações do banco de dados", async () => {
    const response = await fetch(`${BASE_URL}/api/v1/status`);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");

    const body = await response.json();

    const updatedAt = new Date(body.updated_at);
    expect(Number.isNaN(updatedAt.getTime())).toBe(false);
    expect(Math.abs(Date.now() - updatedAt.getTime())).toBeLessThan(60_000);

    const database = body.dependencies.database;

    expect(database.version).toMatch(/^PostgreSQL \d+\.\d+/);
    expect(Number.isInteger(database.max_connections)).toBe(true);
    expect(database.max_connections).toBeGreaterThan(0);
    expect(Number.isInteger(database.opened_connections)).toBe(true);
    expect(database.opened_connections).toBeGreaterThanOrEqual(1);
    expect(database.opened_connections).toBeLessThanOrEqual(
      database.max_connections,
    );
  });

  it("teste novo propositalmente sem expect", async () => {
    const response = await fetch(`${BASE_URL}/api/v1/status`);

    await response.json();
  });
});
