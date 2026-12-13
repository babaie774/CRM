#!/usr/bin/env node
// PostToolUse hook: after Claude edits or writes a TypeScript file under src/,
// run the project's own ESLint (--fix) and Prettier on that one file, the way
// lint-staged does. ESLint problems that --fix cannot solve go back to Claude
// (exit 2), so a broken project rule is fixed at once and not at the end.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const file = input.tool_input?.file_path;

if (!file || !existsSync(file)) process.exit(0);

const rel = path.relative(root, file);
// Only source files of this checkout: the ESLint config covers src/**/*.ts.
if (
  rel.startsWith('..') ||
  path.isAbsolute(rel) ||
  !/^src\/.+\.ts$/.test(rel)
) {
  process.exit(0);
}

const bin = name => path.join(root, 'node_modules', '.bin', name);
const env = {
  ...process.env,
  NODE_OPTIONS: process.env.NODE_OPTIONS || '--max-old-space-size=3072',
  FORCE_COLOR: '0',
};
const run = (cmd, args) =>
  spawnSync(cmd, args, { cwd: root, env, encoding: 'utf8' });

const problems = [];

if (existsSync(bin('eslint'))) {
  const r = run(bin('eslint'), ['--fix', '--max-warnings=0', rel]);
  if (r.status !== 0) {
    const output = `${r.stdout || ''}${r.stderr || ''}`.trim();
    problems.push(output);
    if (/suppressions left that do not occur anymore/.test(output)) {
      problems.push(
        `A frozen violation was fixed. Run: npx eslint --prune-suppressions ${rel}\nthen commit eslint-suppressions.json.`
      );
    }
  }
}

if (existsSync(bin('prettier'))) {
  const r = run(bin('prettier'), ['--write', '--log-level', 'warn', rel]);
  if (r.status !== 0)
    problems.push(`${r.stdout || ''}${r.stderr || ''}`.trim());
}

if (problems.length) {
  process.stderr.write(
    `Lint/format problems in ${rel}:\n${problems.join('\n')}\n`
  );
  process.exit(2);
}
