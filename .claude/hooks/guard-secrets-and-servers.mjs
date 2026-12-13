#!/usr/bin/env node
// Enforces the "Secrets" and "Servers" rules of CLAUDE.md for shell commands.
// Secret files: the command is refused. Server and deploy commands: the developer is asked.
// Shell text can be obfuscated, so this is a guard against mistakes, not a sandbox.
import { readFileSync } from 'node:fs';

let command = '';
try {
  command = JSON.parse(readFileSync(0, 'utf8'))?.tool_input?.command ?? '';
} catch {
  process.exit(0);
}

const decide = (permissionDecision, permissionDecisionReason) => {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision,
        permissionDecisionReason,
      },
    })
  );
  process.exit(0);
};

const SECRET_PATTERNS = [
  /(^|[\s"'=/<(])\.env(?!\.example\b)(\.(?!example\b)[\w-]+)?(?![\w.-])/,
  /\.env\.[\w-]+(?<!\.example)(?![\w.-])/,
  /\.env\*|\.env\.\*|docker\/\.\*|docker\/\*(?!\.example)/,
  /docker\/(env|auth)\//,
  /config\/(nginx\/)?ssl(\/|\s|$|\*)/,
  /redis\/users\.acl/,
  /\.(pem|key|p12|pfx)(?![\w-])/,
  /\*\.(pem|key|p12|pfx)/,
];

const WIDE_SEARCH =
  /\b(grep|rg|ag)\b[^|;&]*\s(-[a-zA-Z]*[rR][a-zA-Z]*\s[^|;&]*)?(\.|docker\/?|config\/?|redis\/?)(\s|$)/;

const SERVER_PATTERNS = [
  /(^|[\s;&|(])(ssh|scp|sftp|rsync)\s/,
  /\bdocker\s+(stack|service|swarm|secret|config|node)\b/,
  /\bdocker\s+(-H|--host|--context)\b/,
];

const DEPLOY_SCRIPT = /deploy_prod\.sh|deploy_service\.sh|cleanup-swarm-objects\.sh/;
const READ_ONLY_START =
  /^\s*(bash\s+-n|sh\s+-n|shellcheck|cat|sed\s+-n|head|tail|wc|ls|grep|rg|diff|git|stat|file)\b/;
const runsDeployScript = text =>
  text
    .split(/&&|\|\||[;|\n]/)
    .some(part => DEPLOY_SCRIPT.test(part) && !READ_ONLY_START.test(part));

if (SECRET_PATTERNS.some(pattern => pattern.test(command))) {
  decide(
    'deny',
    'This command names a secret file (docker/.env*, docker/auth, config/ssl, config/nginx/ssl, redis/users.acl, *.pem, *.key). CLAUDE.md forbids reading, printing or copying them. Use the *.example template, or ask the developer for the one value you need.'
  );
}

if (/\b(grep|rg|ag)\b/.test(command) && WIDE_SEARCH.test(command)) {
  decide(
    'deny',
    'A search over the repo root, docker/, config/ or redis/ would print secret files. Name the exact files or a subfolder that holds no secrets (backend/src, web/src, docs/, docker/*.example).'
  );
}

if (
  SERVER_PATTERNS.some(pattern => pattern.test(command)) ||
  runsDeployScript(command)
) {
  decide(
    'ask',
    'This command reaches a server or changes the Swarm. CLAUDE.md allows it only when the developer asked for this exact action.'
  );
}

process.exit(0);
