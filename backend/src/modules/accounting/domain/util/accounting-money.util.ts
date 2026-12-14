import { RIALS_PER_TOMAN } from '../constant';
import { AccountingCurrency, AccountingRounding } from '../enum';

const ROUNDERS: Record<AccountingRounding, (value: number) => number> = {
  [AccountingRounding.HALF_UP]: value =>
    Math.sign(value) * Math.round(Math.abs(value)),
  [AccountingRounding.DOWN]: value => Math.trunc(value),
  [AccountingRounding.UP]: value =>
    Math.sign(value) * Math.ceil(Math.abs(value)),
};

/** Rials (the CRM's unit) to the accounting currency, as whole units (26.10). */
export const fromRials = (
  rials: number,
  currency: AccountingCurrency,
  rounding: AccountingRounding
): number =>
  currency === AccountingCurrency.IRT
    ? ROUNDERS[rounding](rials / RIALS_PER_TOMAN) + 0
    : Math.round(rials);

/** An amount from the accounting software back to Rials. */
export const toRials = (amount: number, currency: AccountingCurrency): number =>
  Math.round(
    currency === AccountingCurrency.IRT ? amount * RIALS_PER_TOMAN : amount
  );
