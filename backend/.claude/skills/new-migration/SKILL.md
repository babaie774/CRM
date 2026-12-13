---
name: new-migration
description: Write a TypeORM migration for the backend the way this project requires (file name and timestamp, idempotent up/down, two-release rule for drops and renames, CREATE INDEX CONCURRENTLY without a transaction). Use when a task adds, changes or removes a column, table, index or constraint, or moves data.
---

# Write a migration

Rules: `.cursor/rules/database-security.mdc` section 18.4. Read it once before the first migration of a session.

## 1. Decide what kind of change it is

| Change                                   | What ships in this release                                                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Add a column, table, index or constraint | The migration and the code that uses it.                                                                |
| Drop a column or table                   | **Only the code change** that stops reading and writing it. The drop migration ships one release later. |
| Rename a column or table                 | Add the new name and write both. The old name is dropped one release later.                             |
| Move or backfill data                    | A migration that can run again safely. Large backfills go to a worker job, not a migration.             |

Migrations run **before** the new code is rolled out, so the released code still runs against the new schema. That is why a drop can never ship with the code that stops using the column.

## 2. Name the file

- Folder: `migrations/`. Name: `<timestamp>-<PascalCaseName>.ts`.
- The timestamp is **not** the current time. Take the highest number in `migrations/` and add `100000` (for example `1799002100000` → `1799002200000`).
- The class is `<PascalCaseName><timestamp>`, with `name = '<PascalCaseName><timestamp>'`.

Write the file by hand. `npm run migration:generate` needs a running database and produces SQL you must still review.

## 2.1 Look at the real schema first

If a read-only Postgres MCP server is connected (`postgres-local` or `postgres-dev`; see `CLAUDE.md`, Tools; never production), check before writing:

- `get_object_details` on the table: the current columns, constraints and indexes. Do not assume the entity file and the database agree.
- For a new index: `explain_query` on the query it is for, once as it is and once with the hypothetical index, and put the before and after in the migration's opening comment.
- For `NOT NULL`, `UNIQUE` or a foreign key on an existing table: a count of the rows that would violate it (`SELECT count(*) ...`), so the migration handles them.

The connection is read-only by role. Never try to apply the migration through it. If the MCP is not connected, say in the report that the schema and plan were not checked against a database.

## 3. Write it

Copy the shape of a real one:

- New index on a table with traffic: `migrations/1799002100000-AddFileMediaJobStatusUpdatedIndex.ts`. It uses `CREATE INDEX CONCURRENTLY IF NOT EXISTS`, sets `public transaction = false as const;`, and first drops an invalid index left by a failed build.
- Drop of a column: `migrations/1799000400000-DropLegacyUserAvatarColumn.ts`. It returns early when the column is already gone and stops when data would be lost.

Every migration must:

- Be safe to run twice: `IF NOT EXISTS` / `IF EXISTS`, `queryRunner.hasColumn(...)`, `hasTable(...)`.
- Have a `down()` that reverses it, or a comment that says why it cannot.
- Start with a comment that says why the change is needed, the lock impact, and the rollback.
- Keep business rules in the database where possible: `NOT NULL`, `UNIQUE`, `CHECK`, foreign keys. A soft-delete table needs a uniqueness rule that still holds after a soft delete (a partial unique index).

A drop migration whose code change is already released names that commit, which must be on `main`:

```ts
// contract-after: <commit sha>
```

## 4. Keep the entity in step

Change the entity in `src/modules/<module>/domain/entity/` to match (not for a drop: the entity lost the field one release earlier). A new entity is also added to `src/app.entities.ts` and to `TypeOrmModule.forFeature([...])` in its module.

## 5. Check it

One command at a time:

```bash
npm run migration:check:contract
npm run migration:run
npm run migration:validate
```

- `migration:check:contract` fails when a new drop migration comes with an entity that lost lines and is not on `main` yet. Do not work around it: split the change into two releases.
- `migration:run` and `migration:validate` need the local database. If it is not running, say so in the report; do not start Docker unless the developer asks.
- Then run `/verify` for the TypeScript changes.

## Never

- A session-level `SET` in a manual production query (PgBouncer hands the connection, with the setting, to the application). Use `BEGIN READ ONLY; ...; COMMIT`.
- External I/O (HTTP, queue, S3) inside a migration transaction.
- Editing a migration that has already run on production. Write a new one.
