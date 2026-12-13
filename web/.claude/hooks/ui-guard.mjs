#!/usr/bin/env node
// PostToolUse hook: after an edit to a UI file, run the strict accessibility and security
// lint (eslint.ui.config.mjs) and the spacing checks (scripts/spacing-check.mjs) on that
// file and on its last committed version. The edit is
// sent back (exit 2) only when it ADDS violations of a rule; what was already there is not
// the edit's job to fix.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
let file;
try {
  file = JSON.parse(readFileSync(0, 'utf8') || '{}').tool_input?.file_path;
} catch {
  process.exit(0);
}
if (!file || !existsSync(file)) process.exit(0);

const rel = path.relative(root, file);
const eslint = path.join(root, 'node_modules', '.bin', 'eslint');
if (
  rel.startsWith('..') ||
  !/^src\/.+\.(tsx?|jsx?|mjs)$/.test(rel) ||
  rel.startsWith('src/api/') ||
  /\.test\.[a-z]+$/.test(rel) ||
  !existsSync(eslint)
) {
  process.exit(0);
}

const lint = source => {
  const args = [
    '-c',
    'eslint.ui.config.mjs',
    '-f',
    'json',
    '--no-warn-ignored',
  ];
  const result =
    source === undefined
      ? spawnSync(eslint, [...args, rel], { cwd: root, encoding: 'utf8' })
      : spawnSync(eslint, [...args, '--stdin', '--stdin-filename', rel], {
          cwd: root,
          encoding: 'utf8',
          input: source,
        });
  try {
    return (JSON.parse(result.stdout)[0]?.messages ?? []).filter(
      message => !message.message.startsWith('Definition for rule')
    );
  } catch {
    return null;
  }
};

const { findSpacingIssues } = await import(
  pathToFileURL(path.join(root, 'scripts', 'spacing-check.mjs')).href
);
const check = source => {
  const messages = lint(source);
  if (messages === null) return null;
  const text = source ?? readFileSync(file, 'utf8');
  return [...messages, ...findSpacingIssues(text)];
};

const current = check();
if (current === null || current.length === 0) process.exit(0);

const committed = spawnSync('git', ['show', `HEAD:${rel}`], {
  cwd: root,
  encoding: 'utf8',
});
const before = committed.status === 0 ? (check(committed.stdout) ?? []) : [];

const countByRule = messages =>
  messages.reduce(
    (counts, { ruleId }) => counts.set(ruleId, (counts.get(ruleId) ?? 0) + 1),
    new Map()
  );
const beforeCounts = countByRule(before);
const afterCounts = countByRule(current);

const added = [...afterCounts].filter(
  ([rule, count]) => count > (beforeCounts.get(rule) ?? 0)
);
if (added.length === 0) process.exit(0);

const lines = added.flatMap(([rule, count]) => [
  `${rule}: ${beforeCounts.get(rule) ?? 0} before this edit, ${count} now`,
  ...current
    .filter(message => message.ruleId === rule)
    .map(
      message =>
        `  ${rel}:${message.line}:${message.column}  ${message.message}`
    ),
]);

process.stderr.write(
  `This edit adds accessibility, security or spacing violations. Fix the ones you added; see .cursor/rules/ux-accessibility.mdc and spacing-layout.mdc.\n${lines.join('\n')}\n`
);
process.exit(2);
