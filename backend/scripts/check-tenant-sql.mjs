#!/usr/bin/env node
/**
 * Tenant filter guard (multi-tenancy rule 3.5).
 *
 * 1. Every raw SQL text that reads or writes a tenant-owned table must name
 *    `tenant_id` (the reader passes the tenant from the request context).
 * 2. Every `createQueryBuilder(...)` chain outside the base tenant-scoped
 *    repository must filter by tenant.
 *
 * Tenant-owned tables are the entities that extend TenantOwnedEntity. A
 * reviewed exception goes in ALLOWED with its reason.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');
const BASE_SCOPED =
  'src/base/repository/infra/repository/tenant-scoped.repository.ts';

/**
 * file:table (raw SQL) or file:builder (query builder) => why it is safe.
 * Worker jobs run for every business at once and act on rows by id; they
 * never return rows to a caller.
 */
const WORKER = 'worker job across all businesses; acts on rows by id';
const ALLOWED = new Map([
  [
    'src/modules/appointment/infra/repository/appointment-job.repository.ts:builder',
    WORKER,
  ],
  [
    'src/modules/invoice/infra/repository/installment.repository.ts:builder',
    WORKER,
  ],
  [
    'src/modules/ticket/infra/repository/ticket-job.repository.ts:builder',
    WORKER,
  ],
  [
    'src/modules/cheque/infra/repository/cheque-job.repository.ts:builder',
    WORKER,
  ],
  [
    'src/modules/communication/infra/repository/message-queue.repository.ts:message_log',
    WORKER,
  ],
  [
    'src/modules/integration/infra/repository/webhook-queue.repository.ts:webhook_delivery',
    WORKER,
  ],
  [
    'src/modules/integration/infra/repository/webhook-queue.repository.ts:webhook_endpoint',
    `${WORKER}; the endpoint is joined on the same tenant`,
  ],
  [
    'src/base/idempotency/infra/repository/idempotency.repository.ts:idempotency_record',
    'worker clean-up of keys older than a week across all businesses; returns no rows',
  ],
  [
    'src/modules/survey/infra/repository/survey-job.repository.ts:builder',
    WORKER,
  ],
  [
    'src/modules/report-builder/infra/repository/report-schedule.repository.ts:builder',
    WORKER,
  ],
  [
    'src/modules/automation/infra/repository/automation-queue.repository.ts:builder',
    'insert of a row whose values carry the tenant id',
  ],
]);

const SQL_START = /\b(SELECT|UPDATE|INSERT\s+INTO|DELETE\s+FROM|WITH)\b/i;
const TABLE_REF = /\b(?:FROM|JOIN|UPDATE|INTO)\s+"?([a-z_][a-z0-9_]*)"?/gi;
const LITERAL = /`([^`]*)`|'((?:[^'\\\n]|\\.)*)'/g;

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, files);
    else if (full.endsWith('.ts') && !full.endsWith('.spec.ts'))
      files.push(full);
  }
  return files;
}

const rel = file => path.relative(ROOT, file).split(path.sep).join('/');
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

const files = walk(SRC).map(file => ({
  file: rel(file),
  text: readFileSync(file, 'utf8'),
}));

const tenantTables = new Set();
const tenantClasses = new Set();
for (const { text } of files) {
  if (!/extends\s+TenantOwnedEntity\b/.test(text)) continue;
  for (const match of text.matchAll(/@Entity\(\s*'([a-z0-9_]+)'/g))
    tenantTables.add(match[1]);
  for (const match of text.matchAll(
    /class\s+(\w+)\s+extends\s+TenantOwnedEntity/g
  ))
    tenantClasses.add(match[1]);
}

/** A builder matters only on a tenant-owned repository or a raw DataSource. */
const touchesTenantRows = text =>
  /DataSource|EntityManager/.test(text) ||
  [...text.matchAll(/@InjectRepository\((\w+)\)/g)].some(match =>
    tenantClasses.has(match[1])
  );

const violations = [];
for (const { file, text } of files) {
  for (const match of text.matchAll(LITERAL)) {
    const sql = match[1] ?? match[2] ?? '';
    if (!SQL_START.test(sql)) continue;
    const tables = [...sql.matchAll(TABLE_REF)]
      .map(ref => ref[1])
      .filter(t => tenantTables.has(t));
    if (tables.length === 0 || /tenant_id/.test(sql)) continue;
    for (const table of new Set(tables)) {
      if (ALLOWED.has(`${file}:${table}`)) continue;
      violations.push(
        `${file}:${lineOf(text, match.index)} raw SQL on "${table}" without tenant_id`
      );
    }
  }
  if (file === BASE_SCOPED || !touchesTenantRows(text)) continue;
  for (const match of text.matchAll(/createQueryBuilder\(/g)) {
    const end = text.indexOf(';', match.index);
    const chain = text.slice(match.index, end === -1 ? undefined : end);
    if (/tenant/i.test(chain) || ALLOWED.has(`${file}:builder`)) continue;
    violations.push(
      `${file}:${lineOf(text, match.index)} query builder without a tenant filter`
    );
  }
}

if (violations.length) {
  console.error(`check-tenant-sql: ${violations.length} problem(s)`);
  for (const line of violations) console.error(`- ${line}`);
  process.exit(1);
}
console.log(
  `check-tenant-sql: ${tenantTables.size} tenant tables, every raw query and builder filters by tenant.`
);
