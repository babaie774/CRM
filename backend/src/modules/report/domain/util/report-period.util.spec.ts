import {
  percentChange,
  periodDays,
  previousPeriod,
  toPeriod,
} from './report-period.util';

describe('report period', () => {
  it('covers whole days, the last one included', () => {
    const period = toPeriod('2026-12-01', '2026-12-07');
    expect(period.from.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(period.to.toISOString()).toBe('2026-12-08T00:00:00.000Z');
    expect(periodDays(period)).toBe(7);
  });

  it('compares with the same length right before', () => {
    const previous = previousPeriod(toPeriod('2026-12-08', '2026-12-14'));
    expect(previous.from.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(previous.to.toISOString()).toBe('2026-12-08T00:00:00.000Z');
  });

  it('gives percent change or null', () => {
    expect(percentChange(150, 100)).toBe(50);
    expect(percentChange(1, 3)).toBe(-66.7);
    expect(percentChange(5, 0)).toBeNull();
  });
});
