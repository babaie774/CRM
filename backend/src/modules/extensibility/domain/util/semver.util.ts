const PARTS = 3;

/** "1.6.0" -> [1, 6, 0]; missing parts are 0. Null when not a version. */
export const parseVersion = (value: string): number[] | null => {
  const parts = value.trim().split('.');
  if (parts.length === 0 || parts.length > PARTS) return null;
  const numbers = parts.map(part => (/^\d+$/.test(part) ? Number(part) : NaN));
  if (numbers.some(Number.isNaN)) return null;
  while (numbers.length < PARTS) numbers.push(0);
  return numbers;
};

export const compareVersions = (left: string, right: string): number => {
  const a = parseVersion(left) ?? [];
  const b = parseVersion(right) ?? [];
  for (let index = 0; index < PARTS; index += 1) {
    const diff = (a[index] ?? 0) - (b[index] ?? 0);
    if (diff !== 0) return Math.sign(diff);
  }
  return 0;
};

const COMPARATOR = /^(>=|<=|>|<|=|\^)?\s*(\d+(?:\.\d+){0,2})$/;

const meets = (version: string, comparator: string): boolean => {
  const match = COMPARATOR.exec(comparator.trim());
  if (!match) return false;
  const [, operator = '=', target] = match;
  const diff = compareVersions(version, target);
  switch (operator) {
    case '>=':
      return diff >= 0;
    case '<=':
      return diff <= 0;
    case '>':
      return diff > 0;
    case '<':
      return diff < 0;
    case '^': {
      const major = parseVersion(target)?.[0];
      return diff >= 0 && parseVersion(version)?.[0] === major;
    }
    default:
      return diff === 0;
  }
};

/**
 * Whether a version meets a range of space-separated comparators, all of
 * which must hold: ">=1.2 <2", "^1.4.0" or "1.6.0" (24.09).
 */
export const satisfiesRange = (version: string, range: string): boolean => {
  if (!parseVersion(version)) return false;
  const comparators = range.trim().split(/\s+/).filter(Boolean);
  return (
    comparators.length > 0 &&
    comparators.every(comparator => meets(version, comparator))
  );
};
