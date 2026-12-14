import { commissionOf } from './commission.util';

describe('commissionOf', () => {
  it('takes the percent of the paid amount', () => {
    expect(commissionOf(10_000_000, 7.5)).toBe(750_000);
  });

  it('rounds down to a whole rial', () => {
    expect(commissionOf(333, 10)).toBe(33);
  });

  it('is zero with no rate or no money', () => {
    expect(commissionOf(5_000, 0)).toBe(0);
    expect(commissionOf(0, 20)).toBe(0);
  });
});
