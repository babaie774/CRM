#!/usr/bin/env node
// Opens a rendered page of the running app in headless Chromium through Playwright and
// checks what can be measured there: names, labels, keyboard reach, focus visibility,
// target size, reflow and console errors (WCAG 2.2 A and AA criteria are named per check).
// This is a checking tool, not a test suite: it writes no files.
//
//   node scripts/a11y-check.mjs <url> [--mobile] [--storage <playwright storage state json>]
//
// Exit 0: no problems. Exit 1: problems found. Exit 2: the page could not be loaded.
import { chromium, devices } from 'playwright';

const MIN_TARGET_SIZE_PX = 24;
const MAX_TAB_STOPS = 40;

const args = process.argv.slice(2);
const url = args.find(arg => /^https?:\/\//.test(arg));
const isMobile = args.includes('--mobile');
const storageIndex = args.indexOf('--storage');
const storageState = storageIndex >= 0 ? args[storageIndex + 1] : undefined;

if (!url) {
  console.error(
    'usage: node scripts/a11y-check.mjs <url> [--mobile] [--storage <file>]'
  );
  process.exit(2);
}

const browser = await chromium.launch();
const context = await browser.newContext({
  ...(isMobile
    ? devices['Pixel 7']
    : { viewport: { width: 1366, height: 800 } }),
  ignoreHTTPSErrors: true,
  locale: 'fa-IR',
  storageState,
});
const page = await context.newPage();
const consoleErrors = [];
page.on(
  'console',
  message => message.type() === 'error' && consoleErrors.push(message.text())
);
page.on('pageerror', error => consoleErrors.push(error.message));

try {
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
} catch (error) {
  console.error(`could not load ${url}: ${error.message}`);
  await browser.close();
  process.exit(2);
}

const pageFacts = await page.evaluate(minSize => {
  const isVisible = element => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return (
      box.width > 0 &&
      box.height > 0 &&
      style.visibility !== 'hidden' &&
      style.display !== 'none'
    );
  };
  const label = element =>
    (
      element.getAttribute('aria-label') ||
      element.textContent ||
      element.getAttribute('title') ||
      element.tagName
    )
      .trim()
      .slice(0, 40);
  const targets = [
    ...document.querySelectorAll(
      'a[href], button, [role="button"], input, select, textarea, [tabindex]'
    ),
  ].filter(isVisible);
  const smallTargets = targets
    .map(element => ({ element, box: element.getBoundingClientRect() }))
    .filter(
      ({ element, box }) =>
        (box.width < minSize || box.height < minSize) &&
        getComputedStyle(element).display !== 'inline'
    )
    .map(
      ({ element, box }) =>
        `${label(element)} (${Math.round(box.width)}x${Math.round(box.height)}px)`
    );
  const accessibleName = element =>
    (
      element.getAttribute('aria-label') ||
      (element.getAttribute('aria-labelledby') || '')
        .split(' ')
        .map(id => document.getElementById(id)?.textContent ?? '')
        .join(' ') ||
      element.textContent ||
      element.getAttribute('title') ||
      element.querySelector('img[alt]')?.getAttribute('alt') ||
      ''
    ).trim();
  const describe = element =>
    `<${element.tagName.toLowerCase()}${element.id ? ` id="${element.id}"` : ''}${element.className && typeof element.className === 'string' ? ` class="${element.className.slice(0, 40)}"` : ''}>`;
  const unnamedControls = [
    ...document.querySelectorAll(
      'button, a[href], [role="button"], [role="link"]'
    ),
  ]
    .filter(isVisible)
    .filter(element => !accessibleName(element))
    .map(describe);
  const imagesWithoutAlt = [...document.querySelectorAll('img:not([alt])')]
    .filter(isVisible)
    .map(describe);
  const unlabelledFields = [
    ...document.querySelectorAll(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea'
    ),
  ]
    .filter(isVisible)
    .filter(
      field =>
        !field.getAttribute('aria-label') &&
        !field.getAttribute('aria-labelledby') &&
        !field.closest('label') &&
        !(
          field.id &&
          document.querySelector(`label[for="${CSS.escape(field.id)}"]`)
        )
    )
    .map(describe);
  const ids = [...document.querySelectorAll('[id]')].map(element => element.id);
  const duplicateIds = [
    ...new Set(ids.filter((id, index) => ids.indexOf(id) !== index)),
  ];
  const headingLevels = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')]
    .filter(isVisible)
    .map(heading => Number(heading.tagName[1]));
  const hasSkippedHeading = headingLevels.some(
    (level, index) => index > 0 && level > headingLevels[index - 1] + 1
  );
  return {
    unnamedControls,
    imagesWithoutAlt,
    unlabelledFields,
    duplicateIds,
    hasSkippedHeading,
    hasMain: Boolean(document.querySelector('main, [role="main"]')),
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
    h1Count: document.querySelectorAll('h1').length,
    title: document.title,
    hasHorizontalScroll:
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth + 1,
    focusableCount: targets.length,
    smallTargets,
  };
}, MIN_TARGET_SIZE_PX);

// Keyboard pass: Tab through the page and record stops with no visible focus indicator.
const invisibleFocus = [];
let tabStops = 0;
for (
  let step = 0;
  step < Math.min(pageFacts.focusableCount, MAX_TAB_STOPS);
  step += 1
) {
  await page.keyboard.press('Tab');
  const stop = await page.evaluate(() => {
    const element = document.activeElement;
    if (!element || element === document.body) return null;
    const style = getComputedStyle(element);
    const hasOutline =
      style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0;
    const hasRing = style.boxShadow !== 'none';
    const name = (
      element.getAttribute('aria-label') ||
      element.textContent ||
      element.tagName
    )
      .trim()
      .slice(0, 40);
    return { name, isIndicated: hasOutline || hasRing };
  });
  if (!stop) continue;
  tabStops += 1;
  if (!stop.isIndicated) invisibleFocus.push(stop.name);
}

await browser.close();

console.log(`page: ${url} (${isMobile ? 'mobile' : 'desktop'})`);
console.log(
  `title: ${pageFacts.title || 'MISSING'} | lang=${pageFacts.lang || 'MISSING'} dir=${pageFacts.dir || 'MISSING'} | h1 count: ${pageFacts.h1Count}`
);

const extra = [
  [!pageFacts.lang, 'the <html> element has no lang (WCAG 3.1.1)'],
  [!pageFacts.title, 'the page has no <title> (WCAG 2.4.2)'],
  [!pageFacts.hasMain, 'the page has no <main> landmark (WCAG 1.3.1)'],
  [pageFacts.hasSkippedHeading, 'heading levels are skipped (WCAG 1.3.1)'],
  [
    pageFacts.imagesWithoutAlt.length > 0,
    `${pageFacts.imagesWithoutAlt.length} image(s) without alt (WCAG 1.1.1): ${pageFacts.imagesWithoutAlt.slice(0, 5).join(' ')}`,
  ],
  [
    pageFacts.unnamedControls.length > 0,
    `${pageFacts.unnamedControls.length} button(s) or link(s) without an accessible name (WCAG 4.1.2): ${pageFacts.unnamedControls.slice(0, 5).join(' ')}`,
  ],
  [
    pageFacts.unlabelledFields.length > 0,
    `${pageFacts.unlabelledFields.length} form field(s) without a label (WCAG 3.3.2): ${pageFacts.unlabelledFields.slice(0, 5).join(' ')}`,
  ],
  [
    pageFacts.duplicateIds.length > 0,
    `duplicate id(s), which break label and aria references: ${pageFacts.duplicateIds.slice(0, 5).join(', ')}`,
  ],
  [
    pageFacts.h1Count !== 1,
    `the page has ${pageFacts.h1Count} <h1> elements; it needs exactly one`,
  ],
  [
    pageFacts.hasHorizontalScroll,
    'the page scrolls horizontally at this width (WCAG 1.4.10 Reflow)',
  ],
  [
    pageFacts.smallTargets.length > 0,
    `${pageFacts.smallTargets.length} target(s) under ${MIN_TARGET_SIZE_PX}px (WCAG 2.5.8): ${pageFacts.smallTargets.slice(0, 5).join('; ')}`,
  ],
  [
    pageFacts.focusableCount > 0 && tabStops === 0,
    'Tab reaches nothing: the page cannot be used with a keyboard (WCAG 2.1.1)',
  ],
  [
    invisibleFocus.length > 0,
    `${invisibleFocus.length} of ${tabStops} tab stops show no focus indicator (WCAG 2.4.7): ${invisibleFocus.slice(0, 5).join('; ')}`,
  ],
  [
    consoleErrors.length > 0,
    `${consoleErrors.length} console error(s): ${consoleErrors.slice(0, 3).join(' | ').slice(0, 300)}`,
  ],
].filter(([failed]) => failed);

console.log(`\npage checks: ${extra.length} problem(s)`);
for (const [, message] of extra) console.log(`- ${message}`);

console.log(
  '\nnot covered by this script: color contrast, ARIA state correctness, focus order that makes sense, meaningful alt text, clear wording, error recovery, screen reader output. Review those by hand.'
);
process.exit(extra.length > 0 ? 1 : 0);
