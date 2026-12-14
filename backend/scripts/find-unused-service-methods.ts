#!/usr/bin/env ts-node
import * as fs from 'fs';
import * as path from 'path';

const SRC_DIR = path.join(__dirname, '../src');

const EXCLUDED_METHODS = new Set([
  // Nest lifecycle hooks: called by the framework, never by name.
  'constructor',
  'onModuleInit',
  'onModuleDestroy',
  'onApplicationBootstrap',
  'beforeApplicationShutdown',
  'onApplicationShutdown',
  // Words the method regex can catch that are not method names.
  'return',
  'typeof',
  'super',
  'async',
  'Array',
  'Object',
  'Pick',
  'Partial',
  'Record',
  'Promise',
  'Set',
  'Map',
  'Number',
  'String',
  'Boolean',
  'Date',
  'ReturnType',
  'parseInt',
  'parseFloat',
  'setTimeout',
  'clearTimeout',
  'setInterval',
  'clearInterval',
  // Bull processor entry point. Add a scheduled (@Cron) or event
  // (@OnEvent) handler here only when the framework calls it by decorator.
  'process',
  // @OnEvent(ACTIVITY_LOGGED_EVENT) in the deal module.
  'onActivityLogged',
  // @OnEvent(AUDIT_RECORDED_EVENT) in the integration module (webhooks).
  'onAuditRecorded',
]);

function findServiceFiles(dir: string, files: string[] = []): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (
      entry.isDirectory() &&
      !entry.name.startsWith('.') &&
      entry.name !== 'node_modules'
    ) {
      findServiceFiles(fullPath, files);
    } else if (
      entry.isFile() &&
      entry.name.endsWith('.service.ts') &&
      !entry.name.includes('.spec.')
    ) {
      files.push(fullPath);
    }
  }
  return files;
}

function extractMethodNames(
  filePath: string
): { method: string; line: number }[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const methods: { method: string; line: number }[] = [];
  const lines = content.split('\n');

  // Match real class method declarations only (optionally with visibility,
  // async, generics, return type, and opening brace).
  const methodRegex =
    /^\s+(?:public\s+|private\s+|protected\s+)?(?:async\s+)?([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:<[^>]*>)?\s*\([^)]*\)\s*(?::\s*[^{]+)?\s*\{/;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith('constructor(')) continue;
    if (
      trimmed.startsWith('if ') ||
      trimmed.startsWith('for ') ||
      trimmed.startsWith('while ')
    )
      continue;
    if (trimmed.startsWith('}') || trimmed.startsWith('{')) continue;

    const match = line.match(methodRegex);
    if (match) {
      const methodName = match[1];
      if (
        !EXCLUDED_METHODS.has(methodName) &&
        !methodName.startsWith('_') &&
        !['if', 'for', 'while', 'switch', 'catch', 'then'].includes(methodName)
      ) {
        methods.push({ method: methodName, line: i + 1 });
      }
    }
  }

  return methods;
}

function buildMethodReferenceCounts(dir: string): Map<string, number> {
  const counts = new Map<string, number>();

  function walk(currentDir: string): void {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (
        entry.isDirectory() &&
        !entry.name.startsWith('.') &&
        entry.name !== 'node_modules'
      ) {
        walk(fullPath);
      } else if (
        entry.isFile() &&
        (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx'))
      ) {
        if (entry.name.includes('.spec.') || entry.name.includes('.e2e-spec.'))
          continue;
        const content = fs.readFileSync(fullPath, 'utf-8');
        const methodCallRegex =
          /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:<[^>]*>)?\s*\(/g;
        let match: RegExpExecArray | null;
        while ((match = methodCallRegex.exec(content)) !== null) {
          const name = match[1];
          counts.set(name, (counts.get(name) ?? 0) + 1);
        }
      }
    }
  }

  walk(dir);
  return counts;
}

async function main() {
  const serviceFiles = findServiceFiles(SRC_DIR);
  const refCounts = buildMethodReferenceCounts(SRC_DIR);
  const unused: Array<{ file: string; method: string; line: number }> = [];

  for (const filePath of serviceFiles) {
    const relPath = path.relative(SRC_DIR, filePath);
    const methods = extractMethodNames(filePath);

    for (const { method, line } of methods) {
      const totalRefs = refCounts.get(method) ?? 0;

      if (totalRefs <= 1) {
        unused.push({ file: relPath, method, line });
      }
    }
  }

  console.log('\n=== Potentially Unused Service Methods ===\n');
  if (unused.length === 0) {
    console.log('No unused methods found.');
    return;
  }

  const byFile = unused.reduce(
    (acc, u) => {
      if (!acc[u.file]) acc[u.file] = [];
      acc[u.file].push({ method: u.method, line: u.line });
      return acc;
    },
    {} as Record<string, { method: string; line: number }[]>
  );

  for (const [file, items] of Object.entries(byFile).sort()) {
    console.log(`${file}`);
    for (const { method, line } of items.sort((a, b) => a.line - b.line)) {
      console.log(`  - ${method} (line ${line})`);
    }
    console.log('');
  }

  console.log(`Total: ${unused.length} potentially unused method(s)\n`);
  process.exit(1);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
