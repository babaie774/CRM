import { POSITION_END_SHARE } from '../constant';
import { AttributionModel } from '../enum';

/**
 * The share of a customer's revenue each touch gets, in touch order
 * (oldest first). Shares add up to 1 (25.08).
 */
export function touchShares(count: number, model: AttributionModel): number[] {
  if (count <= 0) return [];
  if (count === 1) return [1];
  const shares = new Array<number>(count).fill(0);
  switch (model) {
    case AttributionModel.FIRST:
      shares[0] = 1;
      return shares;
    case AttributionModel.LAST:
      shares[count - 1] = 1;
      return shares;
    case AttributionModel.POSITION: {
      const ends = count === 2 ? 1 / 2 : POSITION_END_SHARE;
      const middle = count === 2 ? 0 : (1 - 2 * ends) / (count - 2);
      return shares.map((_, index) =>
        index === 0 || index === count - 1 ? ends : middle
      );
    }
    default:
      return shares.fill(1 / count);
  }
}
