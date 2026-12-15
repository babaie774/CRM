#!/usr/bin/env node
// Checks the env values the panel needs before a build or start.
// Run with: npm run check:env   (reads .env.local / .env when present)
const fs = require('fs');
const path = require('path');

for (const name of ['.env.local', '.env']) {
  const file = path.join(__dirname, '..', name);
  if (fs.existsSync(file)) process.loadEnvFile(file);
}

const isApiBase = value =>
  /^(https?:\/\/[^\s]+|\/[^\s]*)$/.test(value ?? '')
    ? null
    : 'must be a URL that starts with http:// or https://, or a same-origin path such as /api';

const REQUIRED = {
  NEXT_PUBLIC_API_URL: {
    description:
      'Backend API base URL or same-origin path, ending in /api (shipped to the browser; rebuild after a change)',
    example: 'http://localhost:3002/api',
    validate: isApiBase,
  },
};

const problems = Object.entries(REQUIRED).flatMap(([key, rule]) => {
  const value = process.env[key];
  if (!value)
    return [`${key} is missing. ${rule.description}. Example: ${rule.example}`];
  const problem = rule.validate(value);
  return problem ? [`${key} ${problem}. Example: ${rule.example}`] : [];
});

if (problems.length) {
  for (const problem of problems) console.error(`check:env: ${problem}`);
  process.exit(1);
}
console.log('check:env: all required values are set.');
