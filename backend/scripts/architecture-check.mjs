#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

import { SIZE_RULE_BASELINE_FILES } from '../eslint-size-baseline.mjs';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');

const LAYERS = ['domain', 'use-case', 'infra', 'presentation'];

/**
 * Frozen legacy red-line fingerprints. New violations fail the check.
 * Do not add fingerprints. Remove an entry only after the underlying
 * use-case debt is moved behind a port or deleted.
 */
const USE_CASE_REPOSITORY_RED_LINE_ALLOWLIST = new Set([]);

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

function toPosixRel(filePath) {
  return path.relative(ROOT, filePath).split(path.sep).join('/');
}

function getLayerFromPath(relPath) {
  for (const layer of LAYERS) {
    if (relPath.includes(`/${layer}/`)) {
      return layer;
    }
  }
  return null;
}

function getBusinessModuleName(relPath) {
  const match = relPath.match(/^src\/modules\/([^/]+)/);
  return match ? match[1] : null;
}

function isBridgePath(relPath) {
  return relPath.includes('/use-case/bridge/');
}

function resolveImportLayer(fromRel, importPath) {
  if (importPath.startsWith('@modules/')) {
    const withoutAlias = importPath.slice('@modules/'.length);
    if (withoutAlias.startsWith('base/')) {
      return null;
    }
    const segments = withoutAlias.split('/');
    const moduleName = segments[0];
    const restPath = `src/modules/${moduleName}/${segments.slice(1).join('/')}`;
    return {
      moduleName,
      layer: getLayerFromPath(restPath),
    };
  }

  if (!importPath.startsWith('.')) {
    return null;
  }

  const fromAbs = path.join(ROOT, fromRel);
  const resolved = path.normalize(path.join(path.dirname(fromAbs), importPath));
  const resolvedRel = path.relative(ROOT, resolved).split(path.sep).join('/');
  const moduleName = getBusinessModuleName(resolvedRel);
  if (!moduleName) {
    return null;
  }

  return {
    moduleName,
    layer: getLayerFromPath(resolvedRel),
  };
}

function checkModuleDirection(fromRel, content) {
  if (!fromRel.startsWith('src/modules/')) {
    return;
  }
  if (isBridgePath(fromRel)) {
    return;
  }

  const fromModule = getBusinessModuleName(fromRel);
  const fromLayer = getLayerFromPath(fromRel);
  if (!fromModule || !fromLayer) {
    return;
  }

  for (const match of content.matchAll(/from ['"]([^'"]+)['"]/g)) {
    const target = resolveImportLayer(fromRel, match[1]);
    if (!target?.layer || target.moduleName !== fromModule) {
      continue;
    }

    if (
      fromLayer === 'domain' &&
      (target.layer === 'use-case' ||
        target.layer === 'infra' ||
        target.layer === 'presentation')
    ) {
      violations.push(
        `${fromRel}: domain must not import ${target.layer} (${match[1]})`
      );
    }

    if (
      fromLayer === 'use-case' &&
      (target.layer === 'infra' || target.layer === 'presentation')
    ) {
      violations.push(
        `${fromRel}: use-case must not import ${target.layer} (${match[1]})`
      );
    }
  }
}

function collectUseCaseRedLineHits(relPath, content) {
  if (!relPath.includes('/use-case/') || isBridgePath(relPath)) {
    return [];
  }

  const hits = [];
  if (/@InjectRepository/.test(content)) {
    hits.push('use-case uses @InjectRepository');
  }
  if (/createQueryBuilder/.test(content)) {
    hits.push('use-case calls createQueryBuilder');
  }
  if (/\bEntityManager\b/.test(content)) {
    hits.push('use-case uses EntityManager');
  }
  return hits;
}

function checkUseCaseRedLines(relPath, content) {
  for (const label of collectUseCaseRedLineHits(relPath, content)) {
    const fingerprint = `${relPath}::${label}`;
    if (USE_CASE_REPOSITORY_RED_LINE_ALLOWLIST.has(fingerprint)) {
      continue;
    }
    violations.push(fingerprint);
  }
}

/**
 * Frozen legacy base -> business internal-layer imports.
 * New src/base imports of business use-case, infra, or presentation internals fail.
 */
const BASE_BUSINESS_INTERNAL_IMPORT_ALLOWLIST = new Set([]);

function checkBaseBusinessInternalImports(relPath, content) {
  if (!relPath.startsWith('src/base/')) {
    return;
  }

  for (const match of content.matchAll(/from ['"]([^'"]+)['"]/g)) {
    const importPath = match[1];
    const matched = importPath.match(
      /^@modules\/(?!base\/)[^/]+\/(use-case|infra|presentation)(?:\/|$)/
    );
    if (!matched) {
      continue;
    }

    const fingerprint = `${relPath}::${importPath}`;
    if (BASE_BUSINESS_INTERNAL_IMPORT_ALLOWLIST.has(fingerprint)) {
      continue;
    }

    violations.push(
      `${relPath}: base must not import business ${matched[1]} internals (${importPath})`
    );
  }

  if (!relPath.endsWith('.spec.ts')) {
    return;
  }
  for (const match of content.matchAll(/from ['"]([^'"]+)['"]/g)) {
    const importPath = match[1];
    if (!/^@modules\/(?!base\/)/.test(importPath)) {
      continue;
    }
    violations.push(
      `${relPath}: base tests must not import business modules (${importPath})`
    );
  }
}

/** Frozen ESLint violations may only shrink: every listed file must exist. */
function checkEslintSuppressions() {
  const suppressionsPath = path.join(ROOT, 'eslint-suppressions.json');
  if (!existsSync(suppressionsPath)) {
    return;
  }
  const suppressions = JSON.parse(readFileSync(suppressionsPath, 'utf8'));
  for (const relPath of Object.keys(suppressions)) {
    if (!existsSync(path.join(ROOT, relPath))) {
      violations.push(
        `eslint-suppressions.json: ${relPath} no longer exists; run npx eslint --prune-suppressions`
      );
    }
  }
}

/** The size-rule baseline may only shrink: every listed file must exist. */
function checkSizeRuleBaseline() {
  const seen = new Set();
  for (const relPath of SIZE_RULE_BASELINE_FILES) {
    if (seen.has(relPath)) {
      violations.push(`eslint-size-baseline.mjs: duplicate entry ${relPath}`);
    }
    seen.add(relPath);
    if (!existsSync(path.join(ROOT, relPath))) {
      violations.push(
        `eslint-size-baseline.mjs: ${relPath} no longer exists; remove it from the baseline`
      );
    }
  }
}

const files = walk(SRC);
for (const filePath of files) {
  const relPath = toPosixRel(filePath);
  const content = readFileSync(filePath, 'utf8');
  checkModuleDirection(relPath, content);
  checkUseCaseRedLines(relPath, content);
  checkBaseBusinessInternalImports(relPath, content);
}
checkSizeRuleBaseline();
checkEslintSuppressions();

if (violations.length > 0) {
  console.error('Architecture check failed:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log(
  'Architecture check passed with zero direction and red-line violations.'
);
