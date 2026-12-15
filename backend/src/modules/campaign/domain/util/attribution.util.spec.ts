import { AttributionModel } from '../enum';

import { touchShares } from './attribution.util';

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe('touchShares', () => {
  it('gives everything to one touch', () => {
    expect(touchShares(1, AttributionModel.LINEAR)).toEqual([1]);
  });

  it('credits the first or the last touch only', () => {
    expect(touchShares(3, AttributionModel.FIRST)).toEqual([1, 0, 0]);
    expect(touchShares(3, AttributionModel.LAST)).toEqual([0, 0, 1]);
  });

  it('splits evenly in the linear model', () => {
    expect(touchShares(4, AttributionModel.LINEAR)).toEqual([
      0.25, 0.25, 0.25, 0.25,
    ]);
  });

  it('keeps 40% for each end in the position model', () => {
    const shares = touchShares(4, AttributionModel.POSITION);
    expect(shares[0]).toBeCloseTo(0.4);
    expect(shares[1]).toBeCloseTo(0.1);
    expect(sum(shares)).toBeCloseTo(1);
    expect(touchShares(2, AttributionModel.POSITION)).toEqual([0.5, 0.5]);
  });

  it('returns nothing for no touches', () => {
    expect(touchShares(0, AttributionModel.LINEAR)).toEqual([]);
  });
});
