#!/usr/bin/env node
// PostToolUse hook: after Claude edits or writes a file, run the project's
// own ESLint (--fix) and Prettier on that one file, like lint-staged does.
// ESLint errors that --fix cannot solve are sent back to Claude (exit 2).
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const file = input.tool_input?.file_path;

if (!file || !existsSync(file)) process.exit(0);

const rel = path.relative(root, file);
// Only files of this app; never node_modules or build output.
if (
  rel.startsWith('..') ||
  path.isAbsolute(rel) ||
  /(^|\/)(node_modules|\.next|dist|build|coverage)\//.test(rel)
) {
  process.exit(0);
}

const bin = name => path.join(root, 'node_modules', '.bin', name);
const run = (cmd, args) =>
  spawnSync(cmd, args, { cwd: root, encoding: 'utf8' });

const problems = [];

if (/\.(m?js|jsx|ts|tsx)$/.test(rel) && existsSync(bin('eslint'))) {
  const r = run(bin('eslint'), [
    '--fix',
    '--cache',
    '--no-warn-ignored',
    '--max-warnings=0',
    rel,
  ]);
  if (r.status !== 0) problems.push((r.stdout + r.stderr).trim());
}

if (
  /\.(m?js|jsx|ts|tsx|css|json|md)$/.test(rel) &&
  existsSync(bin('prettier'))
) {
  const r = run(bin('prettier'), [
    '--write',
    '--ignore-unknown',
    '--log-level',
    'warn',
    rel,
  ]);
  if (r.status !== 0) problems.push((r.stdout + r.stderr).trim());
}

if (problems.length) {
  process.stderr.write(
    `Lint/format problems in ${rel}:\n${problems.join('\n')}\n`
  );
  process.exit(2);
}
