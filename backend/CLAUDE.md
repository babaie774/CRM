# CRM backend

NestJS 11 + Fastify · TypeORM · PostgreSQL · Redis + Bull (when first needed) · Jest. Multi-tenant: read `.cursor/rules/multi-tenancy.mdc` before touching tenant-owned data. The web panel lives in `../web` and the workspace rules in `../CLAUDE.md`; do not edit them from a backend task.

@.cursorrules
@.cursor/rules/git-commits.mdc
@.cursor/rules/swagger-docs.mdc
@.cursor/rules/multi-tenancy.mdc

## Memory budget and verification

`AGENTS.md` holds these rules for every assistant; here they are enforced by tools, so it is not loaded. Read it when a command is refused or a check is unclear.

- The machine has 8 GB RAM: one heavy Node process at a time (tsc, eslint, jest, knip, ts-node), never chained or in parallel; Jest with explicit spec files and `--maxWorkers=1`; no build, dev server, watcher or Docker build unless the developer asks. The heavy command guard below refuses the rest.
- On "heap out of memory" or exit 137, stop and tell the developer; do not retry with a bigger limit.
- After a code change, run `/verify`; it runs the post-task checks of `AGENTS.md` and explains its failures.

## Tools (Claude Code)

Use these to keep context small. `src/` will grow to thousands of TypeScript files: do not read whole files to find one thing.

- **Serena** (MCP, symbol-level code navigation):
  - Serena 2 runs in REPL mode: it exposes two tools, `initial_instructions` and `serena_repl`. Call `initial_instructions` once per session, then run Serena operations as Python in `serena_repl` (`s.info("<facade>")` prints the operations of a facade).
  - Find code with a file's symbol overview and a symbol search (class, method or function by name), then read only that symbol's body.
  - Before changing a signature, a port, or a DTO, list its references.
  - Edit a whole method or class with Serena's symbol edits; use the normal Edit tool for changes of a few lines.
  - Use plain text search (Grep) for strings, config keys, SQL and non-code files.
  - Serena runs a TypeScript language server, which is a heavy Node process under the memory budget in `AGENTS.md`. If the machine slows down or a check fails with "heap out of memory", tell the developer; Serena can be turned off for the session with `/mcp`.
- **`/verify`** (project skill): runs the whole post-task verification from `AGENTS.md` with one command, `node .claude/skills/verify/verify.mjs`, one step at a time, and stops at the first failure. Use it instead of typing the steps by hand.
- **Task skills** (project skills, loaded when the task matches): `new-migration` (file name, two-release rule for drops, `CREATE INDEX CONCURRENTLY`), `support-route` (`/support` and `/admin` placement and `@Roles`), `new-module` (the four layers, repository port and token, registration).
- **`rule-reviewer`** (subagent, read-only): after `/verify` passes on a change that touches queries, transactions, controllers, responses or module imports, run it to check the review-only rules (N+1, transaction scope, thin controllers, flat responses, secrets in logs). Fix its blockers before reporting the task as done.
- **Lint on edit** (hook): `.claude/hooks/lint-format.mjs` runs ESLint `--fix` and Prettier on each `src/**/*.ts` file right after you edit it and returns what it could not fix. Fix those before the next edit; do not run ESLint on the same file by hand as well.
- **Heavy command guard** (hook): `.claude/hooks/block-heavy-commands.mjs` refuses the commands `AGENTS.md` forbids (whole-repo lint and tests, builds, dev servers, `git stash`, chained heavy checks). Only when the developer asked for that exact command in this conversation, run it again with `CRM_ALLOW_HEAVY=1` in front; never use that prefix on your own.
- **Postgres** (MCP, read-only): two servers, `postgres-local` and `postgres-dev`, show the real schema and query plans so a migration or query is written from facts. Each is connected only when the developer has set its URL (`CRM_PG_LOCAL_URL`, `CRM_PG_DEV_URL`); if the tools are missing, work from the entities and `migrations/` and say the schema was not checked.
  - **Local and dev only. Production is never connected**, by this server, by `psql`, by a tunnel or by any other route, even to read and even if asked in passing: a production query is the developer's to run. `.claude/mcp/postgres-readonly.mjs` connects first and serves only when the database answers with the matching `crm.environment` marker (`local` or `dev`) and a read-only session; do not edit it, add a third target or point either URL elsewhere. The dev database is on the server and is reached through an SSH tunnel that the developer opens; never open the tunnel yourself. Prefer `postgres-local`; use `postgres-dev` when the question needs realistic data volume, such as a query plan.
  - Use `get_object_details` for a table's columns, constraints and indexes, and `explain_query` for a plan (it can simulate an index before you write the migration).
  - It is for looking, never for changing. Do not send `INSERT`, `UPDATE`, `DELETE`, DDL, `SET`, `COPY` or a function with side effects through it, and do not use `psql` or any other route to change a database. Every schema or data change is a migration file that the developer runs.
  - `EXPLAIN ANALYZE` runs the query: use plain `EXPLAIN` unless the query is a cheap `SELECT`.
  - Read structure and plans, not people's data. Do not select rows from user, auth, wallet, payment or message tables; when a sample is truly needed, select only the non-personal columns with `LIMIT 5`. Never copy row data into a file, a commit or a report.
- **Context7** (MCP, current library docs): before writing code against NestJS, TypeORM, Socket.IO, Bull, Jest, class-validator or any other dependency API you are not certain about, call `resolve-library-id` then `query-docs` for the version in `package.json`. Do not fetch docs for plain TypeScript or for this project's own code.
