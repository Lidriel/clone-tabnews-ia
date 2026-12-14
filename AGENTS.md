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
npm run lint          # run ESLint
npm run format        # format with Prettier
npm run format:check  # check Prettier formatting
```

## Quality gate

- Local: husky runs `lint-staged` on `pre-commit`, applying ESLint and Prettier to staged files.
- Remote: the GitHub Actions workflow `.github/workflows/ci.yml` runs ESLint and Prettier on pull requests.

## Stack & Architecture

- Next.js 16 (App Router), React 19, TypeScript (strict mode).
- All application code lives under `app/`, following App Router conventions.
- UI text is in Portuguese (pt-BR); the root layout sets `lang="pt-BR"`.
- Path alias `@/*` maps to the repository root (`tsconfig.json`).
- Deployment target is Vercel: `.gitignore` ignores `.next`, `.vercel`, and `.env*`, so environment variables are expected to be managed outside the repo.
