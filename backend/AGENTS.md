# AI Agent Rules

These rules apply to every AI assistant working in this repository (Claude, Cursor, Codex, Copilot, etc.).
The project rules live in `.cursorrules` (the always-loaded core, with a map of the topic files)
and `.cursor/rules/*.mdc` (topic files). Follow the core always; before editing, read the topic
files that the map in `.cursorrules` lists for the area you touch.

## Memory budget: 4 GB max (MANDATORY)

Every AI assistant working on this project (Claude, Cursor, Codex, Copilot,
etc.) must keep the memory it uses on the developer machine **at or below
4 GB in total**. The machine has 8 GB RAM and freezes above that.

- Run at most **one** heavy Node process at a time (tsc, eslint, jest, knip,
  ts-node scripts). Never in parallel, never chained with `&&`.
- Cap the Node heap of every command you run at 3 GB (leaves room for the
  runtime and the shell inside the 4 GB budget):
  `NODE_OPTIONS=--max-old-space-size=3072`.
  Claude Code sets this automatically from `.claude/settings.json`. Other
  tools must prefix their commands with it.
- Jest: `--maxWorkers=1` only (one process, inside the heap cap). Never more
  workers: each worker is a separate process and multiplies memory use.
- Do not start dev servers, Docker builds, or watchers (`--watch`,
  `start:dev`) unless the developer asks.
- If a command fails with "heap out of memory" or exit 137, stop and tell the
  developer. Do not retry it with a bigger limit or more workers.

## Post-task verification (MANDATORY, lightweight)

After every task or question that changes code, **do not build the project**
(`npm run build` / `nest build` are slow and not needed for verification).

The developer machine has limited RAM. Heavy whole-repo commands have frozen
it. Run only these checks, **one command per step, never chained with `&&`
and never in parallel**, and stop at the first failure:

```bash
# 1. Lint + format ONLY the changed files (not all of src/)
npx eslint --max-warnings=0 <changed .ts files>
npx prettier --check <changed .ts files>

# 2. Typecheck ONCE per verification
npm run typecheck

# 3. Light repo checks, one at a time
npm run architecture:check
npm run check:unused
npm run check:unused-methods
npm run check:unused-port-methods
npm run check:duplicates

# 4. Tests: ONLY the spec files of the changed code, with few workers
npx jest <changed or related .spec.ts files> --maxWorkers=1
```

Get the changed files with `git diff --name-only -- '*.ts'`.

If ESLint stops with "There are suppressions left that do not occur
anymore", a frozen violation was fixed: run
`npx eslint --prune-suppressions <changed .ts files>` and commit
`eslint-suppressions.json`. Do not use `--suppress-all` or
`--suppress-rule` to hide new violations.

Fix every failure caused by the change before reporting the task as done.

## Forbidden heavy commands (MANDATORY)

These have frozen the developer machine. Do not run them:

- `npm run quality:check` or `npm run lint:ci` / `npm run format:check`
  (they lint or format all of `src/`). Lint only changed files instead.
- `npm test`, `npx jest` with no file list, or `npx jest <folder>` for a
  whole module or a wide folder. Pass explicit spec files only.
- Jest without `--maxWorkers=1`.
- `npm run typecheck` more than once in one verification pass, or chained
  with other heavy checks in one command.
- Running two or more heavy commands in parallel (tsc, eslint, jest, knip,
  ts-node scripts).
- `git stash` (or any working tree swap) to compare test results before and
  after a change. Read the failing spec instead.

If a wider test run is truly needed, ask the developer first.
