#!/usr/bin/env node
// PreToolUse hook for Bash: stops the commands CLAUDE.md "Commands" forbids on the 8 GB machine.
// Exit 2 blocks the command and sends the reason to Claude.
// A command that starts with CRM_ALLOW_HEAVY=1 is let through: only when the developer
// asked for that exact command in this conversation.
// Allowed on purpose: `npm run dev:http` (page check only) and `npm run audit:ui` (one ESLint process).
import { readFileSync } from 'node:fs';

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  process.exit(0);
}
const raw = input.tool_input?.command;
if (input.tool_name !== 'Bash' || typeof raw !== 'string') process.exit(0);
if (/^\s*CRM_ALLOW_HEAVY=1\s/.test(raw)) process.exit(0);

// Text inside quotes and heredocs is data (commit messages, grep patterns), not a command.
const command = raw
  .replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?\n\s*\2\b/g, ' ')
  .replace(/'[^']*'/g, "''")
  .replace(/"(?:[^"\\]|\\.)*"/g, '""');

const npmRun = names =>
  new RegExp(`\\bnpm\\s+(?:run(?:-script)?\\s+)?(?:${names})(?![\\w:.-])`);

const rules = [
  {
    test: npmRun('build|dev|start|start:http|start:https'),
    reason:
      'Builds and dev servers are not run unless the developer asks. The page check may start `npm run dev:http` in the background and stop it afterwards.',
  },
  {
    test: /\bnext\s+(?:build|start)\b|\bnode\s+server\.js\b/,
    reason: 'Builds and servers are not run unless the developer asks.',
  },
  {
    test: npmRun('lint|format'),
    reason:
      'This runs on all of src/. Lint and format only the changed files: npx eslint --max-warnings=0 <files>, npx prettier --check <files>.',
  },
  {
    test: /\beslint\s+(?:[^|;&]*\s)?(?:\.|src\/?)(?=\s|$)/,
    reason:
      'ESLint on the whole repo or src/ is heavy. Pass the changed files only, or use `npm run audit:ui` for a whole-src report.',
  },
  {
    test: /\bdocker(?:\s+compose|-compose)?\s+(?:build|up)\b|\bdocker\s+buildx\b/,
    reason: 'Docker builds are not started unless the developer asks.',
  },
  {
    test: /\bgit\s+stash(?!\s+(?:list|show)\b)/,
    reason:
      'git stash swaps the working tree; do not use it to compare before and after a change.',
  },
];

const problems = rules.filter(r => r.test.test(command)).map(r => r.reason);

const heavy =
  /\b(?:eslint|prettier|playwright)\b|\bnext\s+(?:build|dev|start)\b|\bnpm\s+run\s+audit:ui\b|\ba11y-check\.mjs\b/g;
const heavyCount = (command.match(heavy) || []).length;
if (heavyCount > 1 && /&&|\|\||;|&\s|\n/.test(command)) {
  problems.push(
    `This command starts ${heavyCount} heavy steps. Run one command per step, never chained and never in parallel.`
  );
}

if (problems.length) {
  process.stderr.write(
    `Blocked by CLAUDE.md (heavy command):\n- ${[...new Set(problems)].join('\n- ')}\n` +
      'Only if the developer asked for this exact command in this conversation: run it again with CRM_ALLOW_HEAVY=1 in front.\n'
  );
  process.exit(2);
}
