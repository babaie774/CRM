#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');

const violations = [];

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      if (entry === 'node_modules' || entry === 'dist') {
        continue;
      }
      walk(fullPath, files);
      continue;
    }
    if (fullPath.endsWith('.ts') && !fullPath.endsWith('.spec.ts')) {
      files.push(fullPath);
    }
  }
  return files;
}

function isFeatureModulePath(filePath) {
  return filePath.includes(`${path.sep}modules${path.sep}`);
}

function isUseCasePath(filePath) {
  return filePath.includes(`${path.sep}use-case${path.sep}`);
}

function isMessageFile(filePath) {
  return (
    /messages/i.test(filePath) ||
    /i18n/i.test(filePath) ||
    filePath.endsWith('.json')
  );
}

function isAllowedPersianFile(filePath) {
  return (
    isMessageFile(filePath) ||
    filePath.endsWith('.sample.ts') ||
    filePath.includes('digit-conversion.util.ts')
  );
}

function checkDirectCacheDelete(content, filePath) {
  if (!isFeatureModulePath(filePath)) {
    return;
  }
  if (/cacheService\.(delete|del)\(/.test(content)) {
    violations.push(`${filePath}: direct cache delete in feature module`);
  }
  if (/invalidateByPattern\(/.test(content)) {
    violations.push(
      `${filePath}: direct cache pattern invalidation in feature module`
    );
  }
}

function checkPersianInSource(content, filePath) {
  if (isAllowedPersianFile(filePath)) {
    return;
  }
  if (/[\u0600-\u06FF]/.test(content)) {
    violations.push(`${filePath}: Persian/Farsi text in non-approved source`);
  }
}

function checkUnauthorizedAdminRoutes(content, filePath) {
  if (!filePath.includes(`${path.sep}presentation${path.sep}`)) {
    return;
  }
  if (/(wallet|transaction)/i.test(filePath)) {
    return;
  }
  if (/@Get\(['"][^'"]*\/admin['"]\)/.test(content)) {
    violations.push(
      `${filePath}: unauthorized /admin route outside wallet/transaction`
    );
  }
}

function checkEntityManagerDeleteInUseCase(content, filePath) {
  if (!isUseCasePath(filePath)) {
    return;
  }
  if (/manager\.delete\(/.test(content)) {
    violations.push(
      `${filePath}: destructive EntityManager.delete in use-case layer`
    );
  }
  if (/transactionalEntityManager\.delete\(/.test(content)) {
    violations.push(
      `${filePath}: destructive transactionalEntityManager.delete in use-case layer`
    );
  }
}

function checkNestedConstants(content, filePath) {
  if (!filePath.includes('constant')) {
    return;
  }
  if (/^\s+[A-Z_]+:\s*\{/m.test(content)) {
    violations.push(`${filePath}: nested constant object detected`);
  }
}

function checkConsoleLog(content, filePath) {
  if (/console\.log\(/.test(content)) {
    violations.push(`${filePath}: console.log usage`);
  }
}

function checkProcessEnv(content, filePath) {
  if (filePath.includes(`${path.sep}infra${path.sep}`)) {
    return;
  }
  if (filePath.includes(`${path.sep}bootstrap`)) {
    return;
  }
  if (filePath.includes('environment-validator.service.ts')) {
    return;
  }
  if (filePath.includes('bootstrap-env.util.ts')) {
    return;
  }
  if (/process\.env/.test(content)) {
    violations.push(`${filePath}: process.env usage outside infra config`);
  }
}

const files = walk(SRC);
for (const filePath of files) {
  const content = readFileSync(filePath, 'utf8');
  checkDirectCacheDelete(content, filePath);
  checkPersianInSource(content, filePath);
  checkUnauthorizedAdminRoutes(content, filePath);
  checkEntityManagerDeleteInUseCase(content, filePath);
  checkNestedConstants(content, filePath);
  checkConsoleLog(content, filePath);
  checkProcessEnv(content, filePath);
}

try {
  execSync('npx tsc --noEmit', { stdio: 'pipe', encoding: 'utf8' });
} catch (error) {
  violations.push(`TypeScript check failed: ${error.stdout || error.message}`);
}

if (violations.length > 0) {
  console.error('PR compliance gate failed:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('PR compliance gate passed.');
