// Spacing checks shared by the edit guard (.claude/hooks/ui-guard.mjs) and the audit
// (scripts/ui-audit.mjs). The rules behind them: .cursor/rules/spacing-layout.mdc.

// This app's canonical spacing scale: 'named' (xs, sm, md ... tokens) or 'numeric' (1, 2, 3 ...).
export const SPACING_SCALE = 'numeric';

const PROPS =
  '(?:p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y)';
const SPACING_CLASS = new RegExp(
  `(?<![\\w\\-\\[/:])((?:[a-z0-9-]+:)*)(-?)(${PROPS})-(\\[[^\\]\\s]+\\]|[0-9]+(?:\\.5)?|px|auto|xs|sm|md|lg|xl|[2-9]xl)(?![\\w\\-\\]])`,
  'g'
);
const TOKEN_PX = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
  '6xl': 80,
  '7xl': 96,
  '8xl': 128,
  '9xl': 160,
};
const PX_TOKEN = Object.fromEntries(
  Object.entries(TOKEN_PX).map(([token, px]) => [px, token])
);
const OFF_GRID = new Set(['1.5', '2.5', '3.5']);
const DYNAMIC_ARBITRARY = /env\(|var\(|calc\(|max\(|min\(|clamp\(/;
const LOGICAL_SIDE = { pl: 'ps', pr: 'pe', ml: 'ms', mr: 'me' };
const INLINE_SPACING =
  /\b(margin|padding|gap|rowGap|columnGap)(Top|Right|Bottom|Left|Inline\w*|Block\w*)?\s*:\s*['"`]?-?\d/;

const nearestTokens = px => {
  const sizes = Object.keys(PX_TOKEN).map(Number);
  const below = Math.max(...sizes.filter(size => size < px));
  const above = Math.min(...sizes.filter(size => size > px));
  return [below, above]
    .filter(Number.isFinite)
    .map(size => `${PX_TOKEN[size]} (${size}px)`)
    .join(' or ');
};

const scaleIssue = (prop, value) => {
  if (SPACING_SCALE === 'named' && /^[1-9]/.test(value)) {
    const px = Number(value) * 4;
    return PX_TOKEN[px]
      ? `use the named token \`${prop}-${PX_TOKEN[px]}\``
      : `${px}px has no token; use ${nearestTokens(px)}`;
  }
  if (SPACING_SCALE === 'numeric' && TOKEN_PX[value]) {
    return `use the numeric step \`${prop}-${TOKEN_PX[value] / 4}\``;
  }
  return null;
};

export const findSpacingIssues = text => {
  const issues = [];
  const lines = text.split('\n');
  lines.forEach((line, index) => {
    const add = (ruleId, column, message) =>
      issues.push({ ruleId, line: index + 1, column, message });
    for (const match of line.matchAll(SPACING_CLASS)) {
      const [, , negative, prop, value] = match;
      const token = match[0];
      const column = match.index + 1;
      if (value.startsWith('[')) {
        if (!DYNAMIC_ARBITRARY.test(value)) {
          add(
            'spacing/arbitrary-value',
            column,
            `\`${token}\`: a fixed value outside the scale; use a step of the scale`
          );
        }
        continue;
      }
      if (OFF_GRID.has(value)) {
        add(
          'spacing/off-grid',
          column,
          `\`${token}\`: ${Number(value) * 4}px is off the 4px grid`
        );
      } else {
        const issue = scaleIssue(prop, value);
        if (issue) add('spacing/wrong-scale', column, `\`${token}\`: ${issue}`);
      }
      if (LOGICAL_SIDE[prop]) {
        add(
          'spacing/physical-side',
          column,
          `\`${token}\`: use \`${LOGICAL_SIDE[prop]}-${value}\` so the side follows RTL`
        );
      }
      if (prop === 'space-x') {
        add(
          'spacing/space-x',
          column,
          `\`${token}\`: use \`gap-x\` on a flex or grid parent; space-x puts margins on the wrong side in RTL`
        );
      }
      if (negative) {
        add(
          'spacing/negative-margin',
          column,
          `\`${token}\`: a negative margin hides a layout problem; fix the parent spacing`
        );
      }
    }
    const nearStyle = lines
      .slice(Math.max(0, index - 3), index + 1)
      .some(near => near.includes('style={'));
    if (nearStyle && INLINE_SPACING.test(line)) {
      add(
        'spacing/inline-style',
        1,
        'spacing in an inline style; use a class from the scale (a computed value needs a named constant)'
      );
    }
  });
  return issues;
};
