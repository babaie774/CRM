import { DiscountKind } from '../enum';

import {
  areTiersValid,
  discountFor,
  pointsFor,
  shareOf,
  tierFor,
} from './sales-growth.util';

describe('sales growth util', () => {
  it('takes a percent off, rounded down', () => {
    expect(discountFor(DiscountKind.PERCENT, 15, 1_000_005)).toBe(150_000);
  });

  it('never takes off more than the purchase', () => {
    expect(discountFor(DiscountKind.AMOUNT, 500_000, 300_000)).toBe(300_000);
  });

  it('splits a commission share in whole rials', () => {
    expect(shareOf(10_000_000, 2.5)).toBe(250_000);
  });

  it('gives no points when loyalty is off', () => {
    expect(pointsFor(5_000_000, null)).toBe(0);
    expect(pointsFor(5_500_000, 1_000_000)).toBe(5);
  });

  it('finds the highest tier reached', () => {
    const tiers = [
      { name: 'silver', minPoints: 10 },
      { name: 'gold', minPoints: 50 },
    ];
    expect(tierFor(5, tiers)).toBeNull();
    expect(tierFor(60, tiers)?.name).toBe('gold');
  });

  it('rejects tiers out of order or with the same name', () => {
    expect(
      areTiersValid([
        { name: 'a', minPoints: 10 },
        { name: 'b', minPoints: 5 },
      ])
    ).toBe(false);
    expect(
      areTiersValid([
        { name: 'a', minPoints: 1 },
        { name: 'a', minPoints: 5 },
      ])
    ).toBe(false);
  });
});
