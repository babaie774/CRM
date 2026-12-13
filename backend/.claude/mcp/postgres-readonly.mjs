#!/usr/bin/env node
// Starts the read-only Postgres MCP server for ONE allowed target: local or dev.
// Usage: node postgres-readonly.mjs <local|dev> [--check]
// The connection URL comes from CRM_PG_LOCAL_URL or CRM_PG_DEV_URL.
// It refuses to start unless (1) the host is allowed for the target and (2) the database
// itself answers with the matching environment marker, which config/postgres/readonly-role.sql
// sets on the role. Production has neither the role nor the marker, so a wrong URL or a
// tunnel to the wrong server cannot connect. There is no production target.
import { spawn } from 'node:child_process';
import pg from 'pg';

const TARGET_ENV = { local: 'CRM_PG_LOCAL_URL', dev: 'CRM_PG_DEV_URL' };
const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
const DEV_LABEL = /^(dev|develop|development|staging|stage|test|qa)$/;
const PRODUCTION_WORD = /prod|production|live|master|primary/;
const LOCAL_ONLY_SSLMODES = new Set(['disable', 'allow', 'prefer', '']);

const refuse = message => {
  process.stderr.write(`postgres-readonly: ${message}\n`);
  process.exit(1);
};

const [target, flag] = process.argv.slice(2);
const envName = TARGET_ENV[target];
if (!envName) refuse('target must be "local" or "dev".');

const rawUrl = process.env[envName];
if (!rawUrl) refuse(`${envName} is not set, so the ${target} database is not connected.`);

let url;
try {
  url = new URL(rawUrl);
} catch {
  refuse(`${envName} is not a valid connection URL.`);
}
if (!/^postgres(ql)?:$/.test(url.protocol)) refuse(`${envName} must be a postgresql:// URL.`);
if (url.searchParams.has('host') || url.searchParams.has('hostaddr')) {
  refuse('a host given as a query parameter is not allowed; put it in the URL itself.');
}

const host = url.hostname.toLowerCase();
const labels = host.split(/[.-]/);
const database = decodeURIComponent(url.pathname.replace(/^\//, '')).toLowerCase();
const user = decodeURIComponent(url.username).toLowerCase();

if (PRODUCTION_WORD.test(host) || PRODUCTION_WORD.test(database)) {
  refuse('the host or database name looks like production. Production is never connected.');
}
if (user !== 'crm_readonly') {
  refuse('the user must be crm_readonly (config/postgres/readonly-role.sql). No other role is accepted.');
}
if (target === 'local' && !LOOPBACK_HOSTS.has(host)) {
  refuse('the local target accepts only localhost, 127.0.0.1 or ::1.');
}
const isTunnel = LOOPBACK_HOSTS.has(host);
if (target === 'dev' && !isTunnel && !labels.some(label => DEV_LABEL.test(label))) {
  refuse('the dev target accepts only an SSH tunnel on localhost or a host with a dev/staging/test label in its name.');
}
if (target === 'dev' && !isTunnel && LOCAL_ONLY_SSLMODES.has(url.searchParams.get('sslmode') ?? '')) {
  refuse('a dev host reached over the network needs sslmode=require (or stricter) in the URL.');
}

const readMarker = async () => {
  const client = new pg.Client({ connectionString: rawUrl, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    const { rows } = await client.query(
      "SELECT current_setting('crm.environment', true) AS environment, current_setting('transaction_read_only') AS read_only"
    );
    return rows[0];
  } finally {
    await client.end().catch(() => {});
  }
};

let marker;
try {
  marker = await readMarker();
} catch (error) {
  refuse(`could not connect to the ${target} database (${error.code ?? error.message}).`);
}
if (marker.environment !== target) {
  refuse(`this database is not marked as "${target}" (marker: ${marker.environment ?? 'none'}). Run config/postgres/readonly-role.sql on the right database; never on production.`);
}
if (marker.read_only !== 'on') {
  refuse('the session is not read-only. Run config/postgres/readonly-role.sql again.');
}

if (flag === '--check') {
  process.stdout.write(`postgres-readonly: ${target} connected (host ${host}, marker ${marker.environment}, read-only ${marker.read_only}).\n`);
  process.exit(0);
}

const child = spawn('uvx', ['postgres-mcp', '--access-mode=restricted'], {
  stdio: 'inherit',
  env: { ...process.env, DATABASE_URI: rawUrl },
});
child.on('exit', code => process.exit(code ?? 1));
child.on('error', error => refuse(`could not start uvx: ${error.message}`));
