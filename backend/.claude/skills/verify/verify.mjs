#!/usr/bin/env node
// Lightweight post-task verification from AGENTS.md ("Post-task verification"),
// as one command: every step runs alone, in order, and the run stops at the
// first failure. AGENTS.md is the source of truth; when it changes, change
// the steps below too.
//
//   node .claude/skills/verify/verify.mjs            changed .ts files (vs HEAD + untracked)
//   node .claude/skills/verify/verify.mjs a.ts b.ts  these files instead
//   node .claude/skills/verify/verify.mjs --dry-run  print the steps, run nothing
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const given = args.filter(a => !a.startsWith('--'));
const TAIL_LINES = 60;

const git = (...a) =>
  spawnSync('git', a, { cwd: root, encoding: 'utf8' })
    .stdout.split('\n')
    .filter(Boolean);

const changed = (
  given.length
    ? given.map(f => path.relative(root, path.resolve(root, f)))
    : [
        ...git('diff', '--name-only', 'HEAD', '--', '*.ts'),
        ...git('ls-files', '--others', '--exclude-standard', '--', '*.ts'),
      ]
).filter((f, i, all) => all.indexOf(f) === i && existsSync(path.join(root, f)));

if (!changed.length) {
  console.log('verify: no changed .ts files. Nothing to check.');
  process.exit(0);
}

// Spec files of the changed code: changed specs, plus the spec next to a
// changed source file.
const isSpec = f => /\.(spec|test)\.ts$/.test(f);
const specs = [
  ...new Set(
    changed
      .map(f => (isSpec(f) ? f : f.replace(/\.ts$/, '.spec.ts')))
      .filter(f => existsSync(path.join(root, f)))
  ),
];

const npx = (bin, ...a) => ['npx', [bin, ...a]];
const npm = script => ['npm', ['run', '--silent', script]];
const steps = [
  ['eslint (changed files)', ...npx('eslint', '--max-warnings=0', ...changed)],
  ['prettier (changed files)', ...npx('prettier', '--check', ...changed)],
  ['typecheck', ...npm('typecheck')],
  ['architecture:check', ...npm('architecture:check')],
  ['check:unused', ...npm('check:unused')],
  ['check:unused-methods', ...npm('check:unused-methods')],
  ['check:unused-port-methods', ...npm('check:unused-port-methods')],
  ['check:duplicates', ...npm('check:duplicates')],
  ...(specs.length
    ? [
        [
          `jest (${specs.length} spec files)`,
          ...npx('jest', ...specs, '--maxWorkers=1'),
        ],
      ]
    : []),
];

console.log(
  `verify: ${changed.length} changed file(s), ${specs.length} spec file(s)`
);
if (dryRun) {
  for (const [name, cmd, a] of steps)
    console.log(`  ${name}: ${cmd} ${a.join(' ')}`);
  if (!specs.length)
    console.log('  jest: skipped, no spec file next to the changed code');
  process.exit(0);
}

const env = {
  ...process.env,
  NODE_OPTIONS: process.env.NODE_OPTIONS || '--max-old-space-size=3072',
  FORCE_COLOR: '0',
};

for (const [name, cmd, a] of steps) {
  const started = Date.now();
  const r = spawnSync(cmd, a, {
    cwd: root,
    env,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  const seconds = ((Date.now() - started) / 1000).toFixed(0);
  if (r.status === 0) {
    console.log(`PASS  ${name}  (${seconds}s)`);
    continue;
  }
  const output = `${r.stdout || ''}${r.stderr || ''}`.trim();
  const lines = output.split('\n');
  console.log(`FAIL  ${name}  (${seconds}s, exit ${r.status ?? r.signal})`);
  if (lines.length > TAIL_LINES)
    console.log(`... ${lines.length - TAIL_LINES} earlier lines left out`);
  console.log(lines.slice(-TAIL_LINES).join('\n'));
  if (
    /heap out of memory/i.test(output) ||
    r.status === 137 ||
    r.signal === 'SIGKILL'
  ) {
    console.log(
      '\nOut of memory. Stop and tell the developer; do not retry with a bigger limit.'
    );
  }
  if (/suppressions left that do not occur anymore/.test(output)) {
    console.log(
      `\nA frozen violation was fixed. Run: npx eslint --prune-suppressions ${changed.join(' ')}\nthen commit eslint-suppressions.json.`
    );
  }
  console.log(
    '\nverify: stopped at the first failure. Later steps did not run.'
  );
  process.exit(1);
}

if (!specs.length)
  console.log('SKIP  jest  (no spec file next to the changed code)');
console.log('verify: all checks passed.');
