---
name: verify
description: Run the lightweight post-task verification from AGENTS.md on the changed TypeScript files (eslint, prettier, typecheck, architecture and unused-code checks, related specs), one step at a time. Use after any change to backend code, before reporting the task as done, or when asked to verify, check, or validate a change.
---

# Verify a backend change

Run the whole verification with one command, from the repository root:

```bash
node .claude/skills/verify/verify.mjs
```

- It can take several minutes (typecheck, knip and the ts-node checks). Run it in the background, or with the longest timeout, and do not start another heavy command while it runs.
- It checks the `.ts` files that differ from `HEAD` plus new untracked ones. To check specific files instead, pass them: `node .claude/skills/verify/verify.mjs src/a.ts src/b.ts`.
- `--dry-run` prints the steps without running them.

## Reading the result

- Each step prints `PASS` or `FAIL` with its duration. The run stops at the first `FAIL` and prints the last 60 lines of that step's output.
- Fix the failure caused by the change, then run the command again. Do not run the remaining steps by hand in parallel.
- `SKIP jest` means no spec file sits next to the changed code. Say so in the report; do not write "tests passed".
- "Out of memory": stop and tell the developer. Do not retry with a bigger limit.
- "A frozen violation was fixed": run the `--prune-suppressions` command it prints and commit `eslint-suppressions.json`.

## What it does not cover

- Specs elsewhere that exercise the changed code. If the change touches a shared service, a port or a DTO, find the specs that use it and run them: `npx jest <spec files> --maxWorkers=1`.
- Migrations (`npm run migration:validate`, `npm run migration:check:contract`): run them, one at a time, when a migration or an entity changed. The pre-commit hook runs them too.
- The review-only rules listed in `.cursor/rules/enforcement-map.mdc` (N+1 queries, transaction scope, thin controllers, flat responses).

The steps come from `AGENTS.md` ("Post-task verification"), which stays the source of truth. If the two differ, follow `AGENTS.md` and fix the script.
