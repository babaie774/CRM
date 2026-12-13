import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

function walk(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full, acc);
    } else if (st.isFile() && full.endsWith('.entity.ts')) {
      acc.push(full);
    }
  }
  return acc;
}

function main() {
  const root = join(__dirname, '..', 'src');
  const files = walk(root);

  const camelNameRegex = /name:\s*['"][A-Za-z0-9]+[A-Z][A-Za-z0-9]*['"]/;
  const violations: string[] = [];

  for (const file of files) {
    const content = readFileSync(file, 'utf8');
    if (camelNameRegex.test(content)) {
      violations.push(file);
    }
  }

  if (violations.length > 0) {
    console.error(
      'Found Column/JoinColumn name overrides that are not snake_case:\n' +
        violations.join('\n')
    );
    process.exit(1);
  }

  console.log('Entity naming check passed (no camelCase DB names found).');
}

main();
