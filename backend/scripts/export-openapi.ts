/**
 * Writes the API contract (the Swagger document) to docs/api/openapi.json,
 * so the web panel can check its calls against it without importing the
 * backend. With --check it only compares and fails when the file is stale.
 * Needs the database in DB_* env, like the integration tests.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { buildSwaggerDocument } from '@modules/base/swagger/infra/config/swagger.config';

import { createTestApp } from '../test/integration/test-app';

const OUTPUT = resolve(__dirname, '../../docs/api/openapi.json');
const INDENT = 2;

const sortKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map(key => [key, sortKeys((value as Record<string, unknown>)[key])])
    );
  }
  return value;
};

async function main(): Promise<void> {
  const app = await createTestApp();
  const document = buildSwaggerDocument(app);
  await app.close();
  const text = `${JSON.stringify(sortKeys(document), null, INDENT)}\n`;
  if (!process.argv.includes('--check')) {
    writeFileSync(OUTPUT, text);
    return;
  }
  const current = readFileSync(OUTPUT, 'utf8');
  if (current !== text) {
    process.stderr.write(
      'docs/api/openapi.json is out of date: run npm run openapi:export and commit it.\n'
    );
    process.exitCode = 1;
  }
}

void main();
