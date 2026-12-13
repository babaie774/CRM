#!/usr/bin/env node
// PreToolUse hook for Bash: stops the commands that AGENTS.md forbids because
// they freeze the 8 GB developer machine ("Memory budget", "Post-task
// verification", "Forbidden heavy commands"). AGENTS.md is the source of
// truth; when it changes, change the rules below too.
//
// Exit 2 blocks the command and sends the reason to Claude.
// A command that starts with CRM_ALLOW_HEAVY=1 is let through: use it only
// when the developer asked for that exact command in this conversation.
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const raw = input.tool_input?.command;
if (input.tool_name !== 'Bash' || typeof raw !== 'string') process.exit(0);
if (/^\s*CRM_ALLOW_HEAVY=1\s/.test(raw)) process.exit(0);

// Text inside quotes and heredocs is data (commit messages, grep patterns),
// not a command.
const command = raw
  .replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?\n\s*\2\b/g, ' ')
  .replace(/'[^']*'/g, "''")
  .replace(/"(?:[^"\\]|\\.)*"/g, '""');

const LIGHT = 'Use the lightweight verification in AGENTS.md (or /verify).';
const npmRun = names =>
  new RegExp(`\\bnpm\\s+(?:run(?:-script)?\\s+)?(?:${names})(?![\\w:.-])`);

const rules = [
  {
    test: npmRun('quality:check|quality:fix|lint:ci|format:check|ci:validate'),
    reason: `This lints or formats all of src/ and freezes the machine. ${LIGHT}`,
  },
  {
    test: /\bnpm\s+run\s+(?:lint|format)(?![\w:.-])/,
    reason:
      'This runs on all of src/. Lint and format only the changed files: npx eslint --max-warnings=0 <files>, npx prettier --check <files>.',
  },
  {
    test: /\bnpm\s+(?:t|test)(?![\w:.-])|\bnpm\s+run\s+(?:test|test:cov|test:unit|test:watch)(?![\w:.-])/,
    reason:
      'The whole test suite is forbidden. Run only the spec files of the changed code: npx jest <spec files> --maxWorkers=1.',
  },
  {
    test: npmRun('build|start:dev|start:debug|start:worker:dev'),
    reason:
      'Builds, dev servers and watchers are not run unless the developer asks. A build is not needed for verification.',
  },
  {
    test: /\bnest\s+(?:build|start)\b/,
    reason:
      'Builds and dev servers are not run unless the developer asks. A build is not needed for verification.',
  },
  {
    test: /\bdocker(?:\s+compose|-compose)?\s+(?:build|up)\b|\bdocker\s+buildx\b/,
    reason: 'Docker builds are not started unless the developer asks.',
  },
  {
    test: /\bgit\s+stash(?!\s+(?:list|show)\b)/,
    reason:
      'git stash is forbidden for comparing test results before and after a change. Read the failing spec instead.',
  },
];

const problems = rules.filter(r => r.test.test(command)).map(r => r.reason);

// Jest: explicit spec files only, one worker, no watch mode.
for (const part of command.split(/&&|\|\||;|\n/)) {
  if (!/(?:^|[\s/])jest(?:\s|$)/.test(part) || /\bnpm\b/.test(part)) continue;
  if (/--watch/.test(part)) {
    problems.push('Jest watch mode is forbidden.');
  }
  if (
    !/--maxWorkers[= ]1\b|(?:^|\s)-w[= ]?1\b|--runInBand|(?:^|\s)-i\b/.test(
      part
    )
  ) {
    problems.push('Jest must run with --maxWorkers=1.');
  }
  if (
    !/\.(?:spec|test)\.[cm]?[jt]s\b/.test(part) &&
    !/--findRelatedTests/.test(part)
  ) {
    problems.push(
      'Jest needs an explicit list of spec files; a bare run or a folder runs too much.'
    );
  }
}

// One heavy Node process per command: never chained, never in parallel.
const heavy =
  /\b(?:tsc|eslint|jest|knip|jscpd|ts-node)\b|\bnpm\s+run\s+(?:typecheck|architecture:check|check:[\w-]+|migration:[\w:-]+)/g;
const heavyCount = (command.match(heavy) || []).length;
if (heavyCount > 1) {
  problems.push(
    `This command starts ${heavyCount} heavy checks. Run one command per step, never chained with && and never in parallel.`
  );
}

if (problems.length) {
  process.stderr.write(
    `Blocked by AGENTS.md (heavy command):\n- ${[...new Set(problems)].join('\n- ')}\n` +
      'Only if the developer asked for this exact command in this conversation: run it again with CRM_ALLOW_HEAVY=1 in front. Otherwise use the lightweight alternative.\n'
  );
  process.exit(2);
}
