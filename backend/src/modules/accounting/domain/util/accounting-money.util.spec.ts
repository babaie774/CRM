import { AccountingCurrency, AccountingRounding } from '../enum';

import { fromRials, toRials } from './accounting-money.util';

describe('accounting money', () => {
  it('keeps Rials as they are', () => {
    expect(
      fromRials(12_345, AccountingCurrency.IRR, AccountingRounding.UP)
    ).toBe(12_345);
  });

  it('turns Rials into Tomans with the chosen rounding', () => {
    const { IRT } = AccountingCurrency;
    expect(fromRials(12_345, IRT, AccountingRounding.HALF_UP)).toBe(1_235);
    expect(fromRials(12_344, IRT, AccountingRounding.HALF_UP)).toBe(1_234);
    expect(fromRials(12_349, IRT, AccountingRounding.DOWN)).toBe(1_234);
    expect(fromRials(12_341, IRT, AccountingRounding.UP)).toBe(1_235);
    expect(fromRials(-12_345, IRT, AccountingRounding.HALF_UP)).toBe(-1_235);
  });

  it('turns amounts back into Rials', () => {
    expect(toRials(1_235, AccountingCurrency.IRT)).toBe(12_350);
    expect(toRials(12_345, AccountingCurrency.IRR)).toBe(12_345);
  });
});
