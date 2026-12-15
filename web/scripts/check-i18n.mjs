// Every Persian interface text in src must have an English entry in
// src/shared/i18n/locales/en (23.11). Template texts are checked with their
// ${...} parts written as {0}, {1}, ... the way the dictionary keys them.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../src/', import.meta.url).pathname;
const LOCALE_DIR = join(ROOT, 'shared/i18n/locales/en');
const PERSIAN = /[؀-ۿ]/;
const LITERAL =
  /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
const SKIP = /\.test\.ts$|\/locales\//;
const NOT_TEXT = new Set(['[,،]']);

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path);
    return /\.(ts|tsx)$/.test(entry.name) && !SKIP.test(path) ? [path] : [];
  });
}

function placeholders(text) {
  let index = 0;
  let out = '';
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (depth === 0 && text[i] === '$' && text[i + 1] === '{') {
      depth = 1;
      i += 1;
      continue;
    }
    if (depth > 0) {
      if (text[i] === '{') depth += 1;
      if (text[i] === '}') depth -= 1;
      if (depth === 0) out += `{${index++}}`;
      continue;
    }
    out += text[i];
  }
  return out;
}

const dictionary = {};
for (const name of readdirSync(LOCALE_DIR)) {
  if (name.endsWith('.json')) {
    Object.assign(
      dictionary,
      JSON.parse(readFileSync(join(LOCALE_DIR, name), 'utf8'))
    );
  }
}

const missing = new Set();
for (const path of files(ROOT)) {
  const source = readFileSync(path, 'utf8');
  for (const match of source.matchAll(LITERAL)) {
    const isTemplate = match[3] !== undefined;
    const raw = match[1] ?? match[2] ?? match[3] ?? '';
    if (!PERSIAN.test(raw) || NOT_TEXT.has(raw)) continue;
    const text = (isTemplate ? placeholders(raw) : raw)
      .replaceAll("\\'", "'")
      .replaceAll('\\"', '"');
    if (dictionary[text] === undefined)
      missing.add(`${text}  (${path.slice(ROOT.length)})`);
  }
}

if (missing.size > 0) {
  console.error(`check:i18n: ${missing.size} texts have no English entry:`);
  for (const line of missing) console.error(`  ${line}`);
  process.exit(1);
}
console.log(
  `check:i18n: ${Object.keys(dictionary).length} English texts cover every Persian text.`
);
