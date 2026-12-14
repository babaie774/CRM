#!/usr/bin/env node
/**
 * Translation guard (23.11): every Persian text in a module message file
 * has an English entry in src/base/i18n/domain/constant/en-part-*.
 * Template values `${...}` count as `{0}`, `{1}`… in the English key.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const SRC = path.join(process.cwd(), 'src');
const I18N_DIR = path.join(SRC, 'base/i18n/domain/constant');
const PERSIAN = /[؀-ۿ]/;
const LITERAL = /'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;

const walk = dir =>
  readdirSync(dir).flatMap(name => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

const normalize = (text, isTemplate) => {
  let index = 0;
  const value = isTemplate
    ? text.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, () => `{${index++}}`)
    : text;
  return value.replace(/\\'/g, "'").replace(/\\n/g, '\n');
};

const known = new Set();
for (const file of walk(I18N_DIR).filter(name => name.includes('en-part-'))) {
  const source = readFileSync(file, 'utf8');
  for (const match of source.matchAll(
    /^\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|([^\s:'"]+)):/gm
  )) {
    const key = match[1] ?? match[2] ?? match[3] ?? '';
    known.add(
      key.replace(/\\'/g, "'").replace(/\\n/g, '\n').replace(/\\"/g, '"')
    );
  }
}

const missing = [];
const messageFiles = walk(SRC).filter(
  file =>
    /messages?\.constants?\.ts$/.test(file) &&
    !file.startsWith(I18N_DIR) &&
    !file.endsWith('.spec.ts')
);
for (const file of messageFiles) {
  const source = readFileSync(file, 'utf8');
  for (const match of source.matchAll(LITERAL)) {
    const isTemplate = match[2] !== undefined;
    const text = match[1] ?? match[2] ?? '';
    if (!PERSIAN.test(text)) continue;
    const key = normalize(text, isTemplate);
    if (!known.has(key)) {
      missing.push(`${path.relative(process.cwd(), file)}: ${key}`);
    }
  }
}

if (missing.length) {
  console.error(
    `check-i18n: ${missing.length} message(s) have no English entry:\n${missing.join('\n')}`
  );
  process.exit(1);
}
console.log(
  `check-i18n: ${known.size} English messages cover every message file.`
);
