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
```

## Quality gate

- Local: husky runs `lint-staged` on `pre-commit`, applying ESLint and Prettier to staged files.
- Remote: the GitHub Actions workflow `.github/workflows/ci.yml` runs ESLint and Prettier on pull requests.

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
