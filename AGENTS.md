# AGENTS.md

Guidance for AI agents working in this repository.

## Project

`clone-tabnews-ia` — a clone of [TabNews](https://tabnews.com.br) built for the [curso.dev](https://curso.dev) course using AI agents.

## Commands

Package manager: npm.

```bash
npm run dev           # start Next.js dev server
npm run build         # production build
npm start             # serve the production build
npm test              # build and run the Vitest suite against the production server
npm run lint          # run ESLint
npm run format        # format with Prettier
npm run format:check  # check Prettier formatting
docker compose up -d  # start local PostgreSQL 19.0 (used by the app and tests)
```

## Database

- Local PostgreSQL 19.0 runs in Docker via `docker-compose.yml` (`docker compose up -d`).
- Container credentials come from `.env.development`, which is gitignored: `POSTGRES_HOST=localhost`, `POSTGRES_PORT=5432`, `POSTGRES_DB=local_db`, `POSTGRES_USER=postgres`, `POSTGRES_PASSWORD=local_password`.
- When `DATABASE_URL` is defined (e.g. Neon on Vercel Preview), it takes precedence over the separate `POSTGRES_*` credentials.
- SSL is enabled with `POSTGRES_SSL=true` (or via `sslmode` in `DATABASE_URL`); `POSTGRES_SSL=false` disables it; the default is off.
- In CI, the same values are provided as environment variables plus a `postgres:19.0` service container.

## Testing rules (E2E)

- Every route (pages and API routes) must have an E2E test.
- E2E tests must hit the real server (the production build started by `tests/global-setup.ts`) and the real database; do not mock the database or the HTTP layer.
- Tests live under `tests/` and are matched by `tests/**/*.test.ts`.
- Managed providers and local Postgres can return different shapes/values for the same query — assert the contract, not exact provider output. For example, `version()` on Neon may return `"19.0 (d8408e8d)"` without the `"PostgreSQL "` prefix seen on local/CI Postgres, and `max_connections`/`opened_connections` vary by provider; use tolerant regexes/ranges (e.g. `/^(PostgreSQL\s+)?\d+\.\d+/i`).
- Keep `DATABASE_URL` isolated per environment: it takes precedence over `POSTGRES_*`, so never run tests with the production `DATABASE_URL` set. Tests must use only the local Docker database (`.env.development`) or the CI `postgres:19.0` service — never point the test suite at production data.

## Quality gate

- Local: husky runs `lint-staged` on `pre-commit`, applying ESLint and Prettier to staged files.
- Remote: the GitHub Actions workflow `.github/workflows/ci.yml` runs ESLint, Prettier and Vitest (`npm test`, with a PostgreSQL service) on pull requests.

## Browser testing (Chrome DevTools MCP)

When driving or measuring the app in a browser:

- Serve the production build (`npm run build && npm start`) and confirm it responds (`curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/`) before opening any page.
- Always pass an explicit `timeout` (e.g. `30000`) to `new_page` and `navigate_page`; never rely on defaults, since network emulation such as Slow 4G raises the navigation timeout to 100 s.
- Do not combine `initScript` with a `reload` navigation (it can crash the target); attach observers with `evaluate_script` after load or open a fresh page.
- Reset or re-check emulation (`emulate`) before reloading, and run performance traces with `autoStop: true` to avoid leaving a trace open indefinitely.
- If a page crashes or hangs, close it with `close_page` and open a new page instead of waiting or retrying indefinitely.

## Stack & Architecture

- Next.js 16 (App Router), React 19, TypeScript (strict mode).
- All application code lives under `app/`, following App Router conventions.
- UI text is in Portuguese (pt-BR); the root layout sets `lang="pt-BR"`.
- Path alias `@/*` maps to the repository root (`tsconfig.json`).
- Deployment target is Vercel: `.gitignore` ignores `.next`, `.vercel`, and `.env*`, so environment variables are expected to be managed outside the repo.
