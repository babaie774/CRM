---
name: api-contract-change
description: Carry a change of the backend API contract (a new, changed, renamed or removed field, endpoint, query parameter or response shape) through the monorepo in the safe order - backend, then web/src/api and the web code that reads it, then removal of the old shape one release later. Use when a task changes what the backend sends or accepts and the web panel reads or sends it.
---

# Change the API contract across backend and web

The rule is in the root `CLAUDE.md`, "Boundaries between the apps". This skill is the procedure. Both apps live in this one repo, but each step is its own commit and the backend step is released first:

| Step | App | Folder |
| --- | --- | --- |
| 1 | backend | `backend/` |
| 2 | web (bridge, then the code that uses it) | `web/src/api`, then `web/src/feature` |
| 3 | backend, one release later | `backend/` |

Before editing an app, read its `CLAUDE.md`.

## 0. Plan first, edit nothing

Write the plan and show it to the developer before the first edit:

1. **The change, exactly.** Old shape and new shape of every field, parameter or route. Name, type, nullability, default.
2. **Additive or breaking.** Adding an optional field or a new endpoint is additive. Renaming, removing, changing a type, making an optional input required, or changing a meaning is breaking and needs all three steps.
3. **Who reads it.** Search the consumers, do not guess: the request and query hook in `web/src/api/<area>/`, any mapper there, and every use of that hook and field name in `web/src/feature` and `web/src/app`.
4. **The list of changes per app**, and which steps this session will do.

If the change is additive and the web does not need the new field yet, only step 1 is needed. Say so and stop there.

## 1. Backend: add the new shape, keep the old one

Follow `backend/CLAUDE.md` and its rules (`api-cache-response.mdc`, `flat-response-shape.mdc`, `multi-tenancy.mdc`, `.cursorrules` 17.10 and 18.4).

- Add the new field, parameter or endpoint. **Do not remove or rename the old one in this release.** For a rename, send both names; for a changed type, add a new field next to the old one.
- Update the DTO (`use-case/dto`), the mapper, and the Swagger config (`use-case/config/*.swagger.config.ts`) so the documented shape is the real one, following `backend/.cursor/rules/swagger-docs.mdc`. Mark the old field `deprecated: true` and name its replacement.
- Response `data` stays flat. A new input is optional or has a default, so a web build that does not send it yet still works.
- A database change that goes with it uses the `new-migration` skill; a staff route uses `support-route`.
- Run `/verify` in the backend.

Commit the backend step on its own. Tell the developer the backend change should be **released** before step 2 ships, and wait for their word when the two are deployed separately.

## 2. Web: use the new shape

- Change the request, query key, hook and mapper in `web/src/api/<area>/`. Keep the names exported from `@/api` stable where you can.
- Read the new field in a way that still works against a backend that has not been released everywhere (the old field as fallback inside the mapper) until step 3.
- Adapt the feature code that reads the old shape (found in step 0).
- Check: lint the changed files, `npm run typecheck`, `npm run validate:imports`, and the regression pass in `web/.cursor/rules/regression-testing.mdc`.

Commit the web step on its own.

## 3. Backend, one release later: remove the old shape

Not in this session unless the developer says steps 1 and 2 are released everywhere.

- Confirm that nothing reads the old shape any more: search `web/src` again.
- Remove the old field, parameter or endpoint, its DTO entry and its Swagger entry. Remove the fallback added in step 2 from `web/src/api`.
- A column that is no longer needed is dropped by a migration one release after the code stopped using it (`new-migration` skill, `// contract-after: <sha>`).

## What to report at the end of every step

- The step done, the app, and the commit (not pushed unless the developer asked).
- The steps that remain, in order, and what each one waits for.
- For a breaking change: the old shape that is still alive and must be removed in step 3. This is the item that gets forgotten; state it every time.

## Never

- Remove or rename something in the backend in the same release that adds its replacement.
- Change the backend and the web in one commit.
- Make the web tolerate a missing field by inventing a value. If the backend does not send it, the contract is wrong: report it.
