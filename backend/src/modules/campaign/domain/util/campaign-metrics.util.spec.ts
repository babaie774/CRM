import { costPer, normalizeUtm, percentOf } from './campaign-metrics.util';

describe('campaign metrics', () => {
  it('divides spend by count and rounds', () => {
    expect(costPer(1_000_000, 3)).toBe(333_333);
  });

  it('returns null when nothing to divide by', () => {
    expect(costPer(500, 0)).toBeNull();
    expect(percentOf(1, 0)).toBeNull();
  });

  it('gives whole percents', () => {
    expect(percentOf(1, 3)).toBe(33);
  });

  it('normalises utm values', () => {
    expect(normalizeUtm('  Konkur-Azar ')).toBe('konkur-azar');
    expect(normalizeUtm('   ')).toBeNull();
    expect(normalizeUtm(undefined)).toBeNull();
  });
});
