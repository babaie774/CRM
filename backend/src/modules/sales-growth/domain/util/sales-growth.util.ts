import { PERCENT_SCALE } from '../constant/sales-growth.constants';
import { DiscountKind } from '../enum';
import { LoyaltyTier } from '../interface/sales-growth.types';

/** Rials off a purchase; never more than the purchase itself. */
export const discountFor = (
  kind: DiscountKind,
  value: number,
  amount: number
): number => {
  const off =
    kind === DiscountKind.PERCENT
      ? Math.floor((amount * value) / PERCENT_SCALE)
      : value;
  return Math.min(off, amount);
};

/** A share of an amount, rounded to whole rials. */
export const shareOf = (amount: number, percent: number): number =>
  Math.round((amount * percent) / PERCENT_SCALE);

/** Whole points earned for a payment; 0 when loyalty is off. */
export const pointsFor = (
  amount: number,
  rialsPerPoint: number | null
): number =>
  rialsPerPoint && rialsPerPoint > 0 ? Math.floor(amount / rialsPerPoint) : 0;

/** The highest tier the points reach, or null below every tier. */
export const tierFor = (
  points: number,
  tiers: LoyaltyTier[]
): LoyaltyTier | null =>
  [...tiers]
    .sort((a, b) => b.minPoints - a.minPoints)
    .find(tier => points >= tier.minPoints) ?? null;

/** Tiers need unique names and rising point levels. */
export const areTiersValid = (tiers: LoyaltyTier[]): boolean => {
  const names = new Set(tiers.map(tier => tier.name.trim()));
  return (
    names.size === tiers.length &&
    tiers.every(
      (tier, index) =>
        index === 0 || tier.minPoints > tiers[index - 1].minPoints
    )
  );
};
