#!/usr/bin/env node
// Checks the layer rules of architecture-boundaries.mdc and
// layer-boundary-enforcement.mdc that ESLint does not cover:
//
//   route (src/app) -> feature ui -> feature hooks -> @/api
//
// - src/shared never imports a feature.
// - A feature never imports another feature.
// - A feature's ui/ never imports @/api; only its hooks/ do.
// - src/api never imports a feature or shared UI.
// - process.env is read only in src/api/config/env.ts (NODE_ENV excepted).
//
// Usage: node scripts/validate-imports.js   (exit 1 on any violation)
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const SOURCE_FILE = /\.(ts|tsx|js|jsx|mjs)$/;
const IMPORT = /(?:from\s+|import\s*\(\s*|require\s*\(\s*)['"]([^'"]+)['"]/g;
const ENV_FILE = 'api/config/env.ts';

const walk = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return SOURCE_FILE.test(entry.name) ? [full] : [];
  });

const featureOf = rel => rel.match(/^feature\/([^/]+)\//)?.[1];
const importedFeature = source => source.match(/^@\/feature\/([^/]+)/)?.[1];

const checkImport = (rel, source) => {
  const fromFeature = featureOf(rel);
  const toFeature = importedFeature(source);
  if (rel.startsWith('shared/') && toFeature)
    return 'src/shared must not import a feature';
  if (fromFeature && toFeature && toFeature !== fromFeature)
    return `feature "${fromFeature}" must not import feature "${toFeature}"`;
  if (/^feature\/[^/]+\/ui\//.test(rel) && /^@\/api(\/|$)/.test(source))
    return 'feature ui must not import @/api; call a hook in the feature hooks/';
  if (
    rel.startsWith('api/') &&
    (toFeature || source.startsWith('@/shared/components'))
  )
    return 'src/api must not import a feature or shared UI';
  return null;
};

const violations = [];
for (const file of walk(SRC)) {
  const rel = path.relative(SRC, file).split(path.sep).join('/');
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(IMPORT)) {
    const problem = checkImport(rel, match[1]);
    if (problem)
      violations.push(`src/${rel}: imports "${match[1]}": ${problem}`);
  }
  if (rel !== ENV_FILE && /process\.env\.(?!NODE_ENV\b)/.test(text)) {
    violations.push(
      `src/${rel}: reads process.env; read env through @/api (src/${ENV_FILE})`
    );
  }
}

if (violations.length) {
  console.error(`validate:imports found ${violations.length} problem(s):`);
  for (const line of violations) console.error(`  ${line}`);
  process.exit(1);
}
console.log('validate:imports: layer rules hold.');
