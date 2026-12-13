#!/usr/bin/env ts-node
/**
 * Finds port and repository interface methods that no source file calls.
 *
 * find-unused-service-methods.ts counts every `name(` as a use, so a port
 * method declared in the interface, the implementation and a facade
 * forwarder looks used three times even when nothing calls it. This check
 * counts only real calls (`.name(` or a `.name` reference) outside specs,
 * and ignores a call made inside an infra method of the same name (a
 * repository facade forwarding to a collaborator).
 *
 * Legacy findings are frozen in unused-port-methods-baseline.json, which may
 * only shrink: the check fails on a new finding and on a baseline entry that
 * is no longer unused (run with --prune-baseline to delete those entries).
 * Never add entries by hand.
 */
import * as fs from 'fs';
import * as path from 'path';

const SRC_DIR = path.join(__dirname, '../src');
const BASELINE_FILE = path.join(__dirname, 'unused-port-methods-baseline.json');
const PORT_DIR_PATTERN = /[\\/](domain[\\/]interface|use-case[\\/]port)[\\/]/;
const SPEC_PATTERN = /\.(spec|e2e-spec)\.ts$/;
const INFRA_DIR_PATTERN = /[\\/]infra[\\/]/;

// Interface member: `  name(`, `  name?(` or `  name<T>(` at the start of a line.
const INTERFACE_METHOD = /^\s+([a-zA-Z_][a-zA-Z0-9_]*)\??\s*(?:<[^>]*>)?\s*\(/;
// Class method: two-space indent, optional modifiers, then `name(`.
const CLASS_METHOD =
  /^ {2}(?:(?:public|private|protected|static|async|readonly|override)\s+)*([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:<[^>]*>)?\s*\(/;
const MEMBER_USE = /\.([a-zA-Z_][a-zA-Z0-9_]*)\b/g;

// Called by the framework or by name strings, not by source code.
const FRAMEWORK_METHODS = new Set([
  'canActivate',
  'intercept',
  'transform',
  'validate',
  'defaultMessage',
  'handle',
  'process',
]);

interface PortMethod {
  file: string;
  method: string;
  line: number;
}

function listFiles(dir: string, files: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && !entry.name.startsWith('.')) {
      listFiles(fullPath, files);
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      files.push(fullPath);
    }
  }
  return files;
}

function listPortMethods(filePath: string): PortMethod[] {
  const methods: PortMethod[] = [];
  let isInsideInterface = false;
  const lines = fs.readFileSync(filePath, 'utf-8').split('\n');
  lines.forEach((line, index) => {
    if (/^export\s+interface\s/.test(line)) {
      isInsideInterface = true;
      return;
    }
    if (/^}/.test(line)) {
      isInsideInterface = false;
      return;
    }
    const match = isInsideInterface ? line.match(INTERFACE_METHOD) : null;
    if (match && !FRAMEWORK_METHODS.has(match[1])) {
      methods.push({
        file: path.relative(SRC_DIR, filePath),
        method: match[1],
        line: index + 1,
      });
    }
  });
  return methods;
}

/** Counts `.name` uses, skipping infra forwarders of the same name. */
function countMemberUses(files: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const filePath of files) {
    const isInfra = INFRA_DIR_PATTERN.test(filePath);
    let currentMethod: string | undefined;
    for (const line of fs.readFileSync(filePath, 'utf-8').split('\n')) {
      if (isInfra) {
        currentMethod = line.match(CLASS_METHOD)?.[1] ?? currentMethod;
      }
      for (const match of line.matchAll(MEMBER_USE)) {
        if (match[1] !== currentMethod) {
          counts.set(match[1], (counts.get(match[1]) ?? 0) + 1);
        }
      }
    }
  }
  return counts;
}

function readBaseline(): Set<string> {
  if (!fs.existsSync(BASELINE_FILE)) {
    return new Set();
  }
  return new Set(JSON.parse(fs.readFileSync(BASELINE_FILE, 'utf-8')));
}

function baselineKey({ file, method }: PortMethod): string {
  return `${file.split(path.sep).join('/')}#${method}`;
}

function main(): void {
  const sourceFiles = listFiles(SRC_DIR).filter(
    file => !SPEC_PATTERN.test(file)
  );
  const uses = countMemberUses(sourceFiles);
  const unused = sourceFiles
    .filter(file => PORT_DIR_PATTERN.test(file))
    .flatMap(listPortMethods)
    .filter(({ method }) => !uses.has(method));

  const baseline = readBaseline();
  const found = new Set(unused.map(baselineKey));
  const added = unused.filter(item => !baseline.has(baselineKey(item)));
  const fixed = [...baseline].filter(key => !found.has(key));

  if (process.argv.includes('--prune-baseline')) {
    const kept = [...baseline].filter(key => found.has(key)).sort();
    fs.writeFileSync(BASELINE_FILE, `${JSON.stringify(kept, null, 2)}\n`);
    console.log(`Pruned ${fixed.length} fixed entries; ${kept.length} left.`);
    return;
  }

  console.log('\n=== Port Methods Nothing Calls ===\n');
  for (const { file, method, line } of added) {
    console.log(`NEW    ${file}:${line}  ${method}`);
  }
  for (const key of fixed) {
    console.log(`FIXED  ${key}  (remove it from the baseline)`);
  }
  if (added.length === 0 && fixed.length === 0) {
    console.log(`No new unused port methods (${baseline.size} frozen).`);
    return;
  }
  console.log(
    '\nRemove each NEW method from its port and implementation. For FIXED ' +
      'entries run: npm run check:unused-port-methods -- --prune-baseline\n'
  );
  process.exit(1);
}

main();
