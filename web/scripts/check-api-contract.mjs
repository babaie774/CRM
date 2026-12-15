/**
 * Checks every call in src/api against the backend's API contract
 * (docs/api/openapi.json, written by the backend's `npm run openapi:export`).
 * A call whose method and path the backend does not serve fails the check,
 * so a renamed or removed route is caught before the panel ships.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const CONTRACT = resolve(ROOT, '../docs/api/openapi.json');
const API_DIR = join(ROOT, 'src/api');
const PREFIX = '/api';
const DEFAULT_METHOD = {
  apiGet: 'GET',
  apiPage: 'GET',
  apiUrl: 'GET',
  apiUpload: 'POST',
  apiDownload: 'POST',
};
const WRITE_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];
const CALL = /\b(apiGet|apiPage|apiSend|apiUpload|apiDownload|apiUrl)\b/g;

const contract = JSON.parse(readFileSync(CONTRACT, 'utf8'));
const routes = Object.entries(contract.paths).map(([path, item]) => ({
  sample: path.slice(PREFIX.length).replace(/\{[^}]+\}/g, 'X'),
  methods: Object.keys(item).map(method => method.toUpperCase()),
}));

const filesIn = dir =>
  readdirSync(dir).flatMap(name => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return filesIn(full);
    return full.endsWith('.ts') && !full.endsWith('.test.ts') ? [full] : [];
  });

/** Skips a generic `<...>` and returns the index of the opening `(`. */
const openParen = (text, from) => {
  let at = from;
  while (/\s/.test(text[at])) at += 1;
  if (text[at] === '<') {
    let depth = 0;
    for (; at < text.length; at += 1) {
      if (text[at] === '<') depth += 1;
      if (text[at] === '>' && text[at - 1] !== '=') depth -= 1;
      if (depth === 0) break;
    }
    at += 1;
    while (/\s/.test(text[at])) at += 1;
  }
  return text[at] === '(' ? at : -1;
};

/** Reads one string or template literal at `at`, or null if it is not one. */
const readLiteral = (text, at) => {
  while (/\s/.test(text[at])) at += 1;
  const quote = text[at];
  if (!["'", '`', '"'].includes(quote)) return null;
  let value = '';
  let index = at + 1;
  while (index < text.length && text[index] !== quote) {
    if (quote === '`' && text.startsWith('${', index)) {
      let depth = 0;
      for (index += 1; index < text.length; index += 1) {
        if (text[index] === '{') depth += 1;
        if (text[index] === '}') depth -= 1;
        if (depth === 0) break;
      }
      value += '\u0000';
    } else {
      value += text[index];
    }
    index += 1;
  }
  return { value, end: index + 1 };
};

const toPattern = path => {
  const clean = path.split('?')[0];
  const escaped = clean
    .split('\u0000')
    .map(part => part.replace(/[.*+?^$()|[\]\\]/g, '\\$&'))
    .join('.+');
  return new RegExp(`^${escaped}$`);
};

const problems = [];
let checked = 0;
let dynamic = 0;

for (const file of filesIn(API_DIR)) {
  if (file.includes(`${join('src', 'api', 'http')}`)) continue;
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(CALL)) {
    const name = match[1];
    if (text.slice(match.index - 9, match.index).includes('function')) continue;
    const paren = openParen(text, match.index + name.length);
    if (paren < 0) continue;
    let methods = [DEFAULT_METHOD[name]];
    let cursor = paren + 1;
    if (name === 'apiSend') {
      const method = readLiteral(text, cursor);
      methods =
        method && !method.value.includes('\u0000')
          ? [method.value]
          : WRITE_METHODS;
      const comma = text.indexOf(',', method ? method.end : cursor);
      cursor = comma + 1;
    }
    const path = readLiteral(text, cursor);
    if (!path || path.value.startsWith('\u0000')) {
      dynamic += 1;
      continue;
    }
    checked += 1;
    const pattern = toPattern(path.value);
    const isServed = routes.some(
      route =>
        pattern.test(route.sample) &&
        methods.some(method => route.methods.includes(method))
    );
    if (!isServed) {
      const line = text.slice(0, match.index).split('\n').length;
      problems.push(
        `${relative(ROOT, file)}:${line}  ${methods.join('|')} ${path.value.replace(/\u0000/g, '${…}')}`
      );
    }
  }
}

if (problems.length) {
  console.error(
    `${problems.length} call(s) not in the API contract (docs/api/openapi.json):`
  );
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(
  `api contract: ${checked} calls match the backend (${dynamic} built from a variable path, not checked).`
);
