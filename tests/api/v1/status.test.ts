import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BASE_URL, PROJECT_ROOT, TEST_PORT } from "../../config";

const ISO_8601_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForResponse(url: string, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    try {
      return await fetch(url, { signal: AbortSignal.timeout(5_000) });
    } catch {
      await delay(250);
    }
  }

  throw new Error(`Servidor não respondeu em ${timeoutMs}ms`);
}

async function stopServer(child: ChildProcess) {
  if (child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  const exited = new Promise<void>((resolve) => {
    child.once("exit", () => resolve());
  });

  child.kill();
  await Promise.race([exited, delay(3_000)]);

  if (
    process.platform === "win32" &&
    child.pid &&
    child.exitCode === null &&
    child.signalCode === null
  ) {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
    });
  }
}

describe("GET /api/v1/status", () => {
  it("retorna a data atual e as informações do banco de dados", async () => {
    const response = await fetch(`${BASE_URL}/api/v1/status`);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");

    const body = await response.json();

    expect(body).toEqual({
      updated_at: expect.any(String),
      dependencies: {
        database: {
          version: expect.any(String),
          max_connections: expect.any(Number),
          opened_connections: expect.any(Number),
        },
      },
    });

    expect(body.updated_at).toMatch(ISO_8601_REGEX);
    expect(new Date(body.updated_at).toISOString()).toBe(body.updated_at);

    const updatedAt = new Date(body.updated_at);
    expect(Number.isNaN(updatedAt.getTime())).toBe(false);
    expect(Math.abs(Date.now() - updatedAt.getTime())).toBeLessThan(60_000);

    const database = body.dependencies.database;

    expect(database.version).toMatch(/^(PostgreSQL\s+)?\d+\.\d+/i);
    expect(Number.isInteger(database.max_connections)).toBe(true);
    expect(database.max_connections).toBeGreaterThan(0);
    expect(Number.isInteger(database.opened_connections)).toBe(true);
    expect(database.opened_connections).toBeGreaterThanOrEqual(1);
    expect(database.opened_connections).toBeLessThanOrEqual(
      database.max_connections,
    );
  });

  it("retorna 503 sem vazar detalhes internos quando o banco está indisponível", async () => {
    const port = TEST_PORT + 1;
    const secretPassword = "senha_super_secreta";
    const secretUser = "usuario_secreto";
    const nextBin = path.join(
      PROJECT_ROOT,
      "node_modules",
      "next",
      "dist",
      "bin",
      "next",
    );

    const child = spawn(
      process.execPath,
      [nextBin, "start", "-p", String(port), "-H", "127.0.0.1"],
      {
        cwd: PROJECT_ROOT,
        env: {
          ...process.env,
          NODE_ENV: "production",
          DATABASE_URL: `postgresql://${secretUser}:${secretPassword}@127.0.0.1:1/banco_inexistente`,
          POSTGRES_SSL: "false",
        },
        stdio: "ignore",
      },
    );

    try {
      const response = await waitForResponse(
        `http://127.0.0.1:${port}/api/v1/status`,
      );

      expect(response.status).toBe(503);
      expect(response.headers.get("content-type")).toContain(
        "application/json",
      );

      const text = await response.text();
      const body = JSON.parse(text);

      expect(body).toEqual({ error: "database_unavailable" });
      expect(text).not.toContain(secretPassword);
      expect(text).not.toContain(secretUser);
      expect(text).not.toContain("127.0.0.1");
      expect(text).not.toContain("banco_inexistente");
      expect(text).not.toMatch(/stack|ECONNREFUSED|at\s+\S+\s+\(/i);
    } finally {
      await stopServer(child);
    }
  });
});
