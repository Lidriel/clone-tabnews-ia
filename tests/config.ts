import path from "node:path";
import { fileURLToPath } from "node:url";

export const TEST_PORT = Number(process.env.TEST_PORT ?? 3100);
export const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;
export const PROJECT_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
