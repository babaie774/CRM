#!/usr/bin/env node
// Audits all of src/ (except src/api, which holds no UI) against WCAG 2.2 A/AA and the
// security rules, and writes a report that groups every finding by WCAG criterion,
// area and file, so the debt can be measured and fixed in order.
//
//   npm run audit:ui                 report in .ui-audit/report.md
//   npm run audit:ui -- --out <file>
//
// Static only: what can be read from the code. Rendered-page checks, contrast, and the
// usability heuristics and Laws of UX are listed at the end of the report as not covered.
import { ESLint } from 'eslint';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { findSpacingIssues, SPACING_SCALE } from './spacing-check.mjs';

const root = process.cwd();
const outIndex = process.argv.indexOf('--out');
const outFile = path.resolve(
  root,
  outIndex >= 0 ? process.argv[outIndex + 1] : '.ui-audit/report.md'
);
const TOP = 20;
const MESSAGE_LENGTH = 140;

const CRITERIA = {
  '1.1.1': ['Non-text content', 'A'],
  '1.2.2': ['Captions (prerecorded)', 'A'],
  '1.3.1': ['Info and relationships', 'A'],
  '1.3.5': ['Identify input purpose', 'AA'],
  '1.4.4': ['Resize text', 'AA'],
  '2.1.1': ['Keyboard', 'A'],
  '2.1.4': ['Character key shortcuts', 'A'],
  '2.2.2': ['Pause, stop, hide', 'A'],
  '2.4.3': ['Focus order', 'A'],
  '2.4.4': ['Link purpose', 'A'],
  '2.4.7': ['Focus visible', 'AA'],
  '3.1.1': ['Language of page', 'A'],
  '3.2.1': ['On focus', 'A'],
  '3.3.2': ['Labels or instructions', 'A'],
  '3.3.8': ['Accessible authentication', 'AA'],
  '4.1.2': ['Name, role, value', 'A'],
  security: ['Security (XSS, injection, unsafe code)', 'Security'],
  spacing: ['Spacing (scale, grid, RTL sides)', 'Spacing'],
  parse: ['File could not be parsed', 'Other'],
  other: ['Other rule', 'Other'],
};

const RULE_CRITERION = {
  'jsx-a11y/alt-text': '1.1.1',
  'jsx-a11y/img-redundant-alt': '1.1.1',
  'jsx-a11y/media-has-caption': '1.2.2',
  'jsx-a11y/heading-has-content': '1.3.1',
  'jsx-a11y/label-has-associated-control': '3.3.2',
  'jsx-a11y/scope': '1.3.1',
  'jsx-a11y/autocomplete-valid': '1.3.5',
  'jsx-a11y/click-events-have-key-events': '2.1.1',
  'jsx-a11y/mouse-events-have-key-events': '2.1.1',
  'jsx-a11y/no-static-element-interactions': '2.1.1',
  'jsx-a11y/no-noninteractive-element-interactions': '2.1.1',
  'jsx-a11y/interactive-supports-focus': '2.1.1',
  'jsx-a11y/no-access-key': '2.1.4',
  'jsx-a11y/no-distracting-elements': '2.2.2',
  'jsx-a11y/tabindex-no-positive': '2.4.3',
  'jsx-a11y/no-noninteractive-tabindex': '2.4.3',
  'jsx-a11y/no-autofocus': '3.2.1',
  'jsx-a11y/anchor-is-valid': '2.4.4',
  'jsx-a11y/anchor-has-content': '2.4.4',
  'jsx-a11y/anchor-ambiguous-text': '2.4.4',
  'jsx-a11y/html-has-lang': '3.1.1',
  'jsx-a11y/lang': '3.1.1',
};
const SECURITY_RULES = new Set([
  'no-restricted-syntax',
  'no-script-url',
  'no-eval',
  'no-implied-eval',
  'no-new-func',
]);

const criterionOf = ruleId => {
  if (!ruleId) return 'parse';
  if (RULE_CRITERION[ruleId]) return RULE_CRITERION[ruleId];
  if (ruleId.startsWith('security/') || SECURITY_RULES.has(ruleId))
    return 'security';
  if (ruleId.startsWith('jsx-a11y/')) return '4.1.2';
  return 'other';
};

const near = (lines, index, before, after, pattern) =>
  lines
    .slice(Math.max(0, index - before), index + after + 1)
    .some(line => pattern.test(line));

const PATTERN_CHECKS = [
  {
    id: 'pattern/outline-removed',
    criterion: '2.4.7',
    message:
      '`outline-none` with no `focus:` / `focus-visible:` style nearby; the focus indicator may be gone',
    test: (lines, i) =>
      /\boutline-none\b/.test(lines[i]) &&
      !near(lines, i, 2, 2, /focus(-visible|-within)?:/),
  },
  {
    id: 'pattern/zoom-blocked',
    criterion: '1.4.4',
    message:
      'the viewport blocks zoom (`userScalable: false` or `maximumScale: 1`)',
    test: (lines, i) =>
      /user-?scalable\s*[:=]\s*['"]?(no|false|0)\b|maximum-?scale\s*[:=]\s*['"]?1(\.0)?\b/i.test(
        lines[i]
      ),
  },
  {
    id: 'pattern/paste-blocked',
    criterion: '3.3.8',
    message: 'paste is prevented; users cannot paste a code or password',
    test: (lines, i) =>
      /onPaste/.test(lines[i]) && near(lines, i, 0, 3, /preventDefault/),
  },
  {
    id: 'pattern/autoplay-without-controls',
    criterion: '2.2.2',
    message: 'media plays by itself with no `controls`; users cannot pause it',
    test: (lines, i) =>
      /\bautoPlay\b/.test(lines[i]) && !near(lines, i, 4, 6, /\bcontrols\b/),
  },
];

const eslint = new ESLint({
  cwd: root,
  overrideConfigFile: path.join(root, 'eslint.ui.config.mjs'),
});
const results = await eslint.lintFiles(['src']);

const findings = [];
for (const result of results) {
  const file = path.relative(root, result.filePath);
  for (const message of result.messages) {
    // An eslint-disable comment for a rule of the main config (react-hooks, @next/next) is not a finding.
    if (message.message.startsWith('Definition for rule')) continue;
    findings.push({
      file,
      line: message.line ?? 0,
      rule: message.ruleId ?? 'parse-error',
      criterion: criterionOf(message.ruleId),
      message: message.message,
    });
  }
  const text = readFileSync(result.filePath, 'utf8');
  for (const issue of findSpacingIssues(text)) {
    findings.push({
      file,
      line: issue.line,
      rule: issue.ruleId,
      criterion: 'spacing',
      message: issue.message,
    });
  }
  const lines = text.split('\n');
  for (let index = 0; index < lines.length; index += 1) {
    for (const check of PATTERN_CHECKS) {
      if (check.test(lines, index)) {
        findings.push({
          file,
          line: index + 1,
          rule: check.id,
          criterion: check.criterion,
          message: check.message,
        });
      }
    }
  }
}

const levelOf = criterion => CRITERIA[criterion][1];
const areaOf = file => file.split('/').slice(0, 3).join('/');
const clean = text =>
  text.replace(/\s+/g, ' ').replace(/\|/g, '\\|').slice(0, MESSAGE_LENGTH);
const countBy = (items, key) => [
  ...items.reduce(
    (map, item) => map.set(key(item), [...(map.get(key(item)) ?? []), item]),
    new Map()
  ),
];
const fileCount = items => new Set(items.map(item => item.file)).size;
const LEVEL_ORDER = { A: 0, Security: 1, AA: 2, Spacing: 3, Other: 4 };

const byCriterion = countBy(findings, finding => finding.criterion).sort(
  ([a, itemsA], [b, itemsB]) =>
    LEVEL_ORDER[levelOf(a)] - LEVEL_ORDER[levelOf(b)] ||
    itemsB.length - itemsA.length
);
const byLevel = countBy(findings, finding => levelOf(finding.criterion));
const byArea = countBy(findings, finding => areaOf(finding.file)).sort(
  (a, b) => b[1].length - a[1].length
);
const byFile = countBy(findings, finding => finding.file).sort(
  (a, b) => b[1].length - a[1].length
);
const appName = JSON.parse(
  readFileSync(path.join(root, 'package.json'), 'utf8')
).name;

const out = [];
out.push(
  `# UI audit: ${appName} (${new Date().toISOString().slice(0, 10)})`,
  ''
);
out.push(
  `Static check of \`src/\` (except \`src/api\`) against WCAG 2.2 A and AA, the security rules and the spacing rules (${SPACING_SCALE} scale): **${findings.length} findings in ${fileCount(findings)} files** (${results.length} files checked).`,
  ''
);
out.push(
  '## Summary',
  '',
  '| Group | Findings | Files |',
  '| --- | ---: | ---: |'
);
for (const level of ['A', 'AA', 'Security', 'Spacing', 'Other']) {
  const items = byLevel.find(([key]) => key === level)?.[1] ?? [];
  const label = level === 'A' || level === 'AA' ? `WCAG level ${level}` : level;
  out.push(`| ${label} | ${items.length} | ${fileCount(items)} |`);
}
out.push(
  '',
  '## By WCAG criterion',
  '',
  'In fix order: level A first, then security, then AA.',
  ''
);
out.push(
  '| Criterion | Level | Findings | Files | Rules |',
  '| --- | --- | ---: | ---: | --- |'
);
for (const [criterion, items] of byCriterion) {
  const [name, level] = CRITERIA[criterion];
  const label = /^\d/.test(criterion) ? `${criterion} ${name}` : name;
  const rules = countBy(items, item => item.rule)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([rule, ruleItems]) => `\`${rule}\` ${ruleItems.length}`)
    .join(', ');
  out.push(
    `| ${label} | ${level} | ${items.length} | ${fileCount(items)} | ${rules} |`
  );
}
out.push('', `## Areas with the most findings (top ${TOP})`, '');
out.push(
  '| Area | Findings | Level A | Security | Spacing | Files |',
  '| --- | ---: | ---: | ---: | ---: | ---: |'
);
for (const [area, items] of byArea.slice(0, TOP)) {
  const levelA = items.filter(item => levelOf(item.criterion) === 'A').length;
  const security = items.filter(item => item.criterion === 'security').length;
  const spacing = items.filter(item => item.criterion === 'spacing').length;
  out.push(
    `| \`${area}\` | ${items.length} | ${levelA} | ${security} | ${spacing} | ${fileCount(items)} |`
  );
}
out.push('', `## Files with the most findings (top ${TOP})`, '');
out.push('| File | Findings | Criteria |', '| --- | ---: | --- |');
for (const [file, items] of byFile.slice(0, TOP)) {
  const criteria = [...new Set(items.map(item => item.criterion))].join(', ');
  out.push(`| \`${file}\` | ${items.length} | ${criteria} |`);
}
out.push('', '## All findings', '');
for (const [criterion, items] of byCriterion) {
  const [name, level] = CRITERIA[criterion];
  const label = /^\d/.test(criterion) ? `${criterion} ${name}` : name;
  out.push(`### ${label} (${level}): ${items.length}`, '');
  for (const item of [...items].sort(
    (a, b) => a.file.localeCompare(b.file) || a.line - b.line
  )) {
    out.push(
      `- \`${item.file}:${item.line}\` ${clean(item.message)} (\`${item.rule}\`)`
    );
  }
  out.push('');
}
out.push('## Not covered by this report', '');
out.push(
  '- **The rendered page:** contrast, real focus order, target size, reflow at 320px and zoom, landmarks and headings as rendered. Run `node scripts/a11y-check.mjs <url>` and `--mobile` on each route while the app runs.',
  '- **Usability heuristics (NN/g) and Laws of UX:** judgment, not lint. Ask Claude to run the `ui-reviewer` subagent on one area at a time, for example `src/feature/orders`.',
  '- **Approximate checks:** rules named `pattern/...` read the source text and can be wrong both ways; confirm each one in the code.',
  ''
);

mkdirSync(path.dirname(outFile), { recursive: true });
writeFileSync(outFile, out.join('\n'));

console.log(
  `${appName}: ${findings.length} findings in ${fileCount(findings)} of ${results.length} files`
);
for (const level of ['A', 'Security', 'AA', 'Spacing', 'Other']) {
  const items = byLevel.find(([key]) => key === level)?.[1] ?? [];
  if (items.length)
    console.log(
      `  ${level.padEnd(9)} ${String(items.length).padStart(4)} findings, ${fileCount(items)} files`
    );
}
console.log(`report: ${path.relative(root, outFile)}`);
