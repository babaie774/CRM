#!/usr/bin/env node
// Load test for the CRM API (16.18). Signs in once as a test user, then sends
// the panel's busiest requests from many parallel users for a fixed time and
// writes a Markdown report: requests per second, p50/p95/p99 latency and
// errors per route, with a pass/fail line against the targets below.
//
// Run it against a dev or staging server, never production:
//   LOAD_BASE_URL=https://crm-dev.example.com/api \
//   LOAD_TENANT=demo LOAD_PHONE=0912... LOAD_PASSWORD=... \
//   node scripts/load/load-test.mjs --users 50 --seconds 60 --out load-report.md
//
// The user only reads, so the test changes no data. API keys are rate limited
// by design; this test uses a normal session, which is not.

import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const { values: args } = parseArgs({
  options: {
    users: { type: 'string', default: '20' },
    seconds: { type: 'string', default: '30' },
    out: { type: 'string', default: 'load-report.md' },
    'p95-ms': { type: 'string', default: '500' },
    'max-error-rate': { type: 'string', default: '0.01' },
  },
});

const BASE = (process.env.LOAD_BASE_URL ?? 'http://localhost:3002/api').replace(
  /\/$/,
  ''
);
const USERS = Number(args.users);
const SECONDS = Number(args.seconds);
const P95_TARGET_MS = Number(args['p95-ms']);
const MAX_ERROR_RATE = Number(args['max-error-rate']);
const MS = 1000;

/** The requests a panel user makes most, with how often each is picked. */
const ROUTES = [
  { name: 'task summary', path: '/tasks/summary', weight: 2 },
  { name: 'invoice summary', path: '/invoices/summary', weight: 1 },
  { name: 'contacts', path: '/contacts?page=1&limit=20', weight: 4 },
  {
    name: 'contact search',
    path: '/contacts?page=1&limit=20&search=09',
    weight: 2,
  },
  { name: 'leads', path: '/leads?page=1&limit=20', weight: 3 },
  { name: 'deals', path: '/deals?page=1&limit=20', weight: 2 },
  { name: 'tasks', path: '/tasks?page=1&limit=20', weight: 3 },
  { name: 'invoices', path: '/invoices?page=1&limit=20', weight: 2 },
  { name: 'activities', path: '/activities?page=1&limit=20', weight: 2 },
  { name: 'global search', path: '/search?q=09', weight: 1 },
  { name: 'me', path: '/auth/me', weight: 1 },
];
const PICK = ROUTES.flatMap(route => Array(route.weight).fill(route));

const need = name => {
  const value = process.env[name];
  if (!value) {
    console.error(`Set ${name} (see the top of this file).`);
    process.exit(2);
  }
  return value;
};

async function signIn() {
  const response = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tenantSlug: need('LOAD_TENANT'),
      phone: need('LOAD_PHONE'),
      password: need('LOAD_PASSWORD'),
    }),
  });
  if (!response.ok) {
    console.error(`Sign-in failed: HTTP ${response.status}`);
    process.exit(2);
  }
  return response.headers
    .getSetCookie()
    .map(line => line.split(';')[0])
    .join('; ');
}

const percentile = (sorted, share) =>
  sorted.length
    ? sorted[Math.min(sorted.length - 1, Math.floor(share * sorted.length))]
    : 0;

const round = value => Math.round(value * 10) / 10;

async function main() {
  const cookie = await signIn();
  const stats = new Map(
    ROUTES.map(route => [route.name, { times: [], errors: 0 }])
  );
  const endAt = Date.now() + SECONDS * MS;

  const user = async () => {
    while (Date.now() < endAt) {
      const route = PICK[Math.floor(Math.random() * PICK.length)];
      const stat = stats.get(route.name);
      const startedAt = performance.now();
      try {
        const response = await fetch(`${BASE}${route.path}`, {
          headers: { cookie },
        });
        await response.arrayBuffer();
        if (!response.ok) stat.errors += 1;
      } catch {
        stat.errors += 1;
      }
      stat.times.push(performance.now() - startedAt);
    }
  };

  console.log(`Load test: ${USERS} users for ${SECONDS} s against ${BASE}`);
  await Promise.all(Array.from({ length: USERS }, user));

  const rows = [];
  const all = [];
  let errors = 0;
  for (const [name, stat] of stats) {
    const sorted = [...stat.times].sort((a, b) => a - b);
    all.push(...sorted);
    errors += stat.errors;
    rows.push(
      `| ${name} | ${sorted.length} | ${round(percentile(sorted, 0.5))} | ${round(percentile(sorted, 0.95))} | ${round(percentile(sorted, 0.99))} | ${stat.errors} |`
    );
  }
  all.sort((a, b) => a - b);
  const total = all.length;
  const p95 = percentile(all, 0.95);
  const errorRate = total ? errors / total : 1;
  const isPass = p95 <= P95_TARGET_MS && errorRate <= MAX_ERROR_RATE;

  const report = [
    `# Load test report`,
    ``,
    `- Date: ${new Date().toISOString()}`,
    `- Server: ${BASE}`,
    `- Parallel users: ${USERS}, duration: ${SECONDS} s`,
    `- Requests: ${total} (${round(total / SECONDS)} per second)`,
    `- Latency (ms): p50 ${round(percentile(all, 0.5))}, p95 ${round(p95)}, p99 ${round(percentile(all, 0.99))}`,
    `- Errors: ${errors} (${round(errorRate * 100)}%)`,
    `- Targets: p95 <= ${P95_TARGET_MS} ms, errors <= ${MAX_ERROR_RATE * 100}%`,
    `- Result: **${isPass ? 'PASS' : 'FAIL'}**`,
    ``,
    `| Route | Requests | p50 ms | p95 ms | p99 ms | Errors |`,
    `|---|---|---|---|---|---|`,
    ...rows,
    ``,
  ].join('\n');
  writeFileSync(args.out, report);
  console.log(report);
  process.exit(isPass ? 0 : 1);
}

await main();
