import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { loadEnvConfig } from "@next/env";
import path from "node:path";
import { BASE_URL, PROJECT_ROOT, TEST_PORT } from "./config";

const READY_TIMEOUT_MS = 60_000;
const POLL_INTERVAL_MS = 250;
const STOP_TIMEOUT_MS = 5_000;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type ServerProcess = ChildProcess & { output: string[] };

function getOutput(child: ServerProcess) {
  return child.output.join("");
}

async function waitForServer(child: ServerProcess) {
  const deadline = Date.now() + READY_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(
        `Servidor encerrou antes de ficar pronto (código ${child.exitCode}).\n${getOutput(child)}`,
      );
    }

    try {
      const response = await fetch(BASE_URL, {
        signal: AbortSignal.timeout(10_000),
      });

      if (response.status === 200) {
        return;
      }
    } catch {
      // Servidor ainda subindo.
    }

    await delay(POLL_INTERVAL_MS);
  }

  throw new Error(
    `Servidor não respondeu em ${READY_TIMEOUT_MS}ms.\n${getOutput(child)}`,
  );
}

async function stopServer(child: ServerProcess) {
  if (child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  const exited = new Promise<void>((resolve) => {
    child.once("exit", () => resolve());
  });

  child.kill();

  await Promise.race([exited, delay(STOP_TIMEOUT_MS)]);

  if (child.exitCode === null && child.signalCode === null) {
    if (process.platform === "win32" && child.pid) {
      spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    } else {
      child.kill("SIGKILL");
    }

    await Promise.race([exited, delay(STOP_TIMEOUT_MS)]);
  }
}

export default async function setup() {
  // O Vitest define NODE_ENV=test e o @next/env, nesse caso, carregaria
  // .env.test em vez de .env.development.
  const env = process.env as Record<string, string | undefined>;
  const nodeEnv = env.NODE_ENV;
  env.NODE_ENV = "development";
  loadEnvConfig(PROJECT_ROOT, true);
  env.NODE_ENV = nodeEnv;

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
    [nextBin, "start", "-p", String(TEST_PORT), "-H", "127.0.0.1"],
    {
      cwd: PROJECT_ROOT,
      env: { ...process.env, NODE_ENV: "production" },
      stdio: ["ignore", "pipe", "pipe"],
    },
  ) as ServerProcess;

  child.output = [];
  child.stdout?.on("data", (chunk) => child.output.push(String(chunk)));
  child.stderr?.on("data", (chunk) => child.output.push(String(chunk)));

  try {
    await waitForServer(child);
  } catch (error) {
    await stopServer(child);
    throw error;
  }

  return async () => {
    await stopServer(child);
  };
}
