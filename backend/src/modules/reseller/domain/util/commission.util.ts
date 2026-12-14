import { PERCENT } from '../constant';

/** Commission in rials, rounded down to a whole rial. */
export const commissionOf = (paid: number, ratePercent: number): number =>
  Math.floor((paid * ratePercent) / PERCENT);
