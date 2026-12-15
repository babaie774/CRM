# CRM — monorepo root

A multi-tenant Persian CRM: a standard core plus add-on packages (marketing, education, clinic). Start with `docs/architecture.md` (layout, tenancy, packages, the map from the feature list to modules).

| Folder | What | Stack | Its own rules |
|--------|------|-------|---------------|
| `backend/` | API (`crm-service`), port 3002 | NestJS 11 + Fastify, TypeORM, PostgreSQL, Jest | `backend/CLAUDE.md` |
| `web/` | Tenant panel (`crm-web`), port 3001 | Next.js 16, React 19, TypeScript, Tailwind 4 | `web/CLAUDE.md` |
| `docker/` | Local dev services, production stack, self-hosted git service | Docker Compose | this file, `docs/deployment.md` |
| `config/` | Database, nginx and runner config | SQL, nginx | this file |
| `docs/` | Architecture and decisions | Markdown | this file |

- Before editing anything inside an app folder, read that folder's `CLAUDE.md` and follow it.
- For app work, open the session in the app folder. A root session does not load the app's `.claude` setup (edit hooks, reviewer subagent, read denies, Serena, Postgres MCP).

## Boundaries between the apps

- **The backend owns the API contract**: routes, request and response DTOs, the response envelope. The web depends only on that contract, never on backend internals, and never imports from `backend/`.
- **`web/src/api` is the only place in the web that knows the backend**: env, HTTP, endpoints, query hooks, mappers.
- **`docs/api/openapi.json` is the written contract.** After a route change, run `npm run openapi:export` in `backend/` (needs the dev database) and commit the file; backend CI fails when it is stale, and web CI (`npm run check:api-contract`) fails when a call in `web/src/api` is not in it.
- **One task changes one app.** If a task needs both, say so before editing and list the change per app. A contract change follows the `api-contract-change` skill: backend first (additive), then web, then removal of the old shape one release later.
- **Tenant isolation is not optional** in either app: the tenant comes from the server session, every query and cache key is scoped by it (`backend/.cursor/rules/multi-tenancy.mdc`, `web/.cursor/rules/panel-security.mdc`).
- **Packages:** a core module never depends on an add-on module.

## Rules

- **Secrets:** never read aloud, print, or commit `.env` files (`backend/.env`, `web/.env*`, `docker/.env`), `*.pem`, `*.key`. A new setting goes in the matching `.env.example` with a `CHANGE_ME` value, and the app that reads it is named.
- **Servers:** do not run `ssh`, deploy commands, or `docker stack` / `docker service` commands unless the developer asks for that exact action.
- **Memory:** run one heavy process at a time; do not start Docker, builds, dev servers or watchers unless asked.
- **Local services:** `docker/docker-compose.dev.yml` (PostgreSQL 16, Redis 7) is for development only. A new third-party image gets an explicit version tag. Never write a command that deletes a volume or a database.

## Commit messages

Before writing a commit message, read `backend/.cursor/rules/git-commits.mdc` (the same file is in `web/`) and follow it: `type(scope): summary`, one paragraph, written as the developer, no trace of an AI. In the backend, an API change also updates Swagger in the same commit (`backend/.cursor/rules/swagger-docs.mdc`).

The root `.husky` hooks run each app's checks only when that app has staged files.

## Guards and skills (Claude Code)

- `.claude/settings.json` and `.claude/hooks/guard-secrets-and-servers.mjs` enforce the two rules above: reading a secret file is refused, and `ssh`, `scp`, `rsync`, `docker stack|service|swarm|secret|config` ask the developer first. Do not look for a way around a refusal; ask the developer for the one value or action you need.
- `api-contract-change` (skill): the procedure for a change to what the backend sends or accepts.
- `config/postgres/readonly-role.sql` creates the read-only database role that the backend's Postgres MCP server connects with. Local and dev databases only, **never production**. The developer runs it; you do not.

## Tools

- **Context7** (MCP): before writing code against a library or tool API (NestJS, Next.js, TypeORM, Tailwind, Docker…), fetch its current docs with Context7 instead of answering from memory.
