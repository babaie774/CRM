# CRM web panel

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind 4 · TanStack Query 5. Persian, RTL. Runs on port 3001 and talks to the backend at `NEXT_PUBLIC_API_URL` (default `http://localhost:3002/api`).

This app is one half of the CRM monorepo. The backend lives in `../backend`. Do not edit it from a web task; an API change goes backend first (see the root `CLAUDE.md` and the `api-contract-change` skill).

@AGENTS.md

## Source tree

`src` holds only `app`, `feature`, `api`, `shared`.

- `src/app` — routes, layouts, framework edges
- `src/feature` — feature modules: `ui/` (components) and `hooks/` (data and flow; the only feature layer that imports `@/api`), plus `utils/`, `constants/`
- `src/api` — backend bridge (env, HTTP, endpoints, query hooks, mappers). `src/api/config/env.ts` is the only file that reads `process.env`.
- `src/shared` — generic UI, providers, hooks, utilities (no feature-specific logic)

Dependency direction: `route (src/app) -> feature ui -> feature hooks -> @/api`. `npm run validate:imports` enforces it. There is no `application/` or `data/` layer; do not create one. Mark an intentional shortcut with `TODO[debt][owner][low|med|high]: reason`.

The CRM is multi-tenant and sold as packages (core, marketing, education, clinic). A feature belongs to one package; the panel shows only the packages the tenant has. Tenant and role come from the server session, never from the URL or local storage (see `panel-security.mdc`).

## Rules are in `.cursor/rules/*.mdc`

They are the canonical rules (`.cursorrules` is only an index of them).

Always-applied rules:

@.cursor/rules/architecture-boundaries.mdc
@.cursor/rules/layer-boundary-enforcement.mdc
@.cursor/rules/clean-code-discipline.mdc
@.cursor/rules/testing-quality-gates.mdc
@.cursor/rules/git-commits.mdc
@.cursor/rules/panel-security.mdc
@.cursor/rules/regression-testing.mdc

Loaded only when a UI file is read or edited (`.claude/rules/`, by path): `ux-accessibility.mdc` and `spacing-layout.mdc`.

Scoped rules are **not** loaded automatically. Read the matching file before editing:

- React / Next.js files: `next-react-rules.mdc`. UI, CSS, Tailwind: `tailwind-ui-rules.mdc`.
- `src/api/**`: `api-data-access-rules.mdc` and `canonical-api.mdc`. Env, request, proxy, CSP: `security-env.mdc`.
- Socket / realtime: `socket-realtime-rules.mdc`. Multi-file refactor: `refactor-review-gate.mdc`.
- API response shapes: the backend Swagger at `/docs` and `backend/.cursor/rules/flat-response-shape.mdc`.

## Commands

Run **one** heavy command at a time, never chained with `&&`, never in parallel.

```bash
npx eslint --max-warnings=0 <changed files>     # lint only what changed
npm run typecheck                                # tsc --noEmit
npm run validate:imports                         # layer direction, env reader
npm run check:env                                # required env values
npx prettier --check <changed files>
```

- There is no test suite yet and you do not create test files on your own. Every behavior change gets the tester's regression pass in `regression-testing.mdc`, and its report.
- Comments are minimal: see `clean-code-discipline.mdc`, "Comments: minimal".
- Do not run `npm run build` or `npm run dev` unless the developer asks.
- Never print or commit `.env` or `.env.local`.

## Tools (Claude Code)

- **Lint on edit** (hook): `.claude/hooks/lint-format.mjs` runs ESLint `--fix` and Prettier on each file right after you edit it and returns what it could not fix. Fix those before the next edit.
- **Heavy command guard** (hook): `.claude/hooks/block-heavy-commands.mjs` refuses build, dev and start servers, whole-repo lint or format, Docker builds, `git stash`, and heavy steps chained in one command. `npm run dev:http` for the page check and `npm run audit:ui` are allowed. Only when the developer asked for that exact command in this conversation, run it again with `CRM_ALLOW_HEAVY=1` in front.
- **UI guard** (hook): `.claude/hooks/ui-guard.mjs` runs the strict accessibility and security lint (`eslint.ui.config.mjs`) on each UI file you edit and refuses an edit that adds violations. Fix them; do not silence them.
- **Page check**: `node scripts/a11y-check.mjs <url>` (and `--mobile`) opens the rendered page in headless Chromium through Playwright and checks names, alt text, labels, headings, keyboard reach, focus visibility, target size and reflow against WCAG 2.2 A and AA. Required for every UI change. It needs the app running on port 3001: use the running one, or start `npm run dev:http` in the background for the check and stop it afterwards.
- **UI audit**: `npm run audit:ui` measures the whole of `src/` against WCAG 2.2 A/AA and the security rules and writes `.ui-audit/report.md`.
- **`ui-reviewer`** (subagent, read-only): run it on every UI change before reporting the task as done. Fix its blockers.
- **Serena** (MCP, symbol-level navigation): call `initial_instructions` once per session, then use `serena_repl`. Find a component, hook or function by symbol and read only that symbol. List references before changing an export in `src/shared` or `src/api`.
- **Context7** (MCP, current docs): before using a Next.js 16, React 19, Tailwind 4 or TanStack Query 5 API you are not certain about, call `resolve-library-id` then `query-docs`.
