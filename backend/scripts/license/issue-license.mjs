#!/usr/bin/env node
/**
 * Vendor tool for on-prem installs (23.12, 23.13). Runs on the vendor's own
 * machine; the private key never goes into the repo or to a customer.
 *
 *   node scripts/license/issue-license.mjs keygen <out-dir>
 *   node scripts/license/issue-license.mjs license --key <private.pem>
 *        --customer <name> --max-users <n> --max-storage-mb <n> --max-sms <n>
 *        [--modules marketing,clinic] [--expires 2027-12-31]
 *        (--fingerprint <server fingerprint> | --usb-key-id <id>)
 *   node scripts/license/issue-license.mjs module --key <private.pem>
 *        --license-id <id> --module <key> [--expires 2027-12-31]
 *   node scripts/license/issue-license.mjs usb-key --key <private.pem> [--key-id <id>]
 *
 * Signed files are written to stdout. The server fingerprint is shown on the
 * customer's license page. Put the public key in LICENSE_PUBLIC_KEY.
 */
import {
  createPrivateKey,
  generateKeyPairSync,
  randomUUID,
  sign,
} from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PACKAGES = ['core', 'marketing', 'education', 'clinic'];

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function readOptions(args) {
  const options = {};
  for (let index = 0; index < args.length; index += 2) {
    const name = args[index];
    if (!name?.startsWith('--') || args[index + 1] === undefined) {
      fail(`Bad option near "${name ?? ''}"`);
    }
    options[name.slice(2)] = args[index + 1];
  }
  return options;
}

const required = (options, name) =>
  options[name] ?? fail(`--${name} is required`);

function count(options, name) {
  const value = Number(required(options, name));
  if (!Number.isInteger(value) || value <= 0) {
    fail(`--${name} must be a whole number above 0`);
  }
  return value;
}

function endDate(options) {
  if (!options.expires) return null;
  const time = Date.parse(`${options.expires}T23:59:59Z`);
  if (Number.isNaN(time)) fail('--expires must look like 2027-12-31');
  return new Date(time).toISOString();
}

function packageKey(value) {
  if (!PACKAGES.includes(value)) {
    fail(`Unknown module "${value}". Use one of: ${PACKAGES.join(', ')}`);
  }
  return value;
}

function signFile(kind, payload, keyPath) {
  const key = createPrivateKey(readFileSync(keyPath, 'utf8'));
  const data = Buffer.from(JSON.stringify(payload), 'utf8');
  const signature = sign(null, data, key);
  return `${JSON.stringify(
    {
      format: 'crm-signed-file',
      kind,
      data: data.toString('base64'),
      signature: signature.toString('base64'),
    },
    null,
    2
  )}\n`;
}

function keygen(outDir) {
  if (!outDir) fail('Give a folder for the key pair');
  mkdirSync(outDir, { recursive: true });
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const publicPem = publicKey.export({ type: 'spki', format: 'pem' });
  writeFileSync(
    join(outDir, 'license-private.pem'),
    privateKey.export({ type: 'pkcs8', format: 'pem' }),
    { mode: 0o600 }
  );
  writeFileSync(join(outDir, 'license-public.pem'), publicPem);
  process.stdout.write(
    `Keys written to ${outDir}. LICENSE_PUBLIC_KEY value:\n${String(publicPem).trim().replaceAll('\n', '\\n')}\n`
  );
}

function license(options) {
  const fingerprint = options.fingerprint;
  const keyId = options['usb-key-id'];
  if (Boolean(fingerprint) === Boolean(keyId)) {
    fail('Give exactly one of --fingerprint or --usb-key-id');
  }
  const modules = (options.modules ?? '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)
    .map(packageKey);
  const payload = {
    licenseId: randomUUID(),
    customer: required(options, 'customer'),
    issuedAt: new Date().toISOString(),
    expiresAt: endDate(options),
    maxUsers: count(options, 'max-users'),
    maxStorageMb: count(options, 'max-storage-mb'),
    maxSmsPerMonth: count(options, 'max-sms'),
    modules,
    binding: fingerprint
      ? { type: 'machine', fingerprint }
      : { type: 'usb', keyId },
  };
  process.stderr.write(`License id: ${payload.licenseId}\n`);
  process.stdout.write(signFile('license', payload, required(options, 'key')));
}

function moduleFile(options) {
  const payload = {
    activationId: randomUUID(),
    licenseId: required(options, 'license-id'),
    module: packageKey(required(options, 'module')),
    issuedAt: new Date().toISOString(),
    expiresAt: endDate(options),
  };
  process.stdout.write(signFile('module', payload, required(options, 'key')));
}

function usbKey(options) {
  const payload = { keyId: options['key-id'] ?? randomUUID() };
  process.stderr.write(`USB key id: ${payload.keyId}\n`);
  process.stdout.write(signFile('usb-key', payload, required(options, 'key')));
}

const [command, ...rest] = process.argv.slice(2);
if (command === 'keygen') keygen(rest[0]);
else if (command === 'license') license(readOptions(rest));
else if (command === 'module') moduleFile(readOptions(rest));
else if (command === 'usb-key') usbKey(readOptions(rest));
else
  fail('Commands: keygen, license, module, usb-key (see the top of this file)');
