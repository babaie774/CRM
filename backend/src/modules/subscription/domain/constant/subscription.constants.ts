import { BillingPeriod } from '../enum';

export const DEFAULT_TRIAL_DAYS = 14;
export const MAX_TRIAL_DAYS = 90;
export const DEFAULT_GRACE_DAYS = 7;
export const MAX_GRACE_DAYS = 60;
/** The trial reminder SMS goes this many days before the trial ends (29.02). */
export const TRIAL_REMINDER_DAYS = 3;
/** Renewal invoices are issued this many days before the period ends (29.03). */
export const RENEWAL_NOTICE_DAYS = 7;
export const PAY_TOKEN_BYTES = 24;
export const INVOICE_NUMBER_PREFIX = 'SUB-';
export const PLAN_CODE_PATTERN = /^[a-z0-9][a-z0-9-]{1,29}$/;
export const PLAN_NAME_MAX_LENGTH = 80;
export const PLAN_DESCRIPTION_MAX_LENGTH = 300;
export const PLAN_PRICE_MAX = 100_000_000_000;
export const INVOICE_NOTE_MAX_LENGTH = 300;
export const CUSTOMER_SEARCH_MAX_LENGTH = 100;
export const MONTHS_IN_PERIOD: Record<BillingPeriod, number> = {
  [BillingPeriod.MONTHLY]: 1,
  [BillingPeriod.YEARLY]: 12,
};
/** Churn risk (29.05): days without any login. */
export const CHURN_HIGH_IDLE_DAYS = 14;
export const CHURN_MEDIUM_IDLE_DAYS = 7;
export const PAYMENT_HTTP_TIMEOUT_MS = 15_000;
/** Zarinpal answers 100 for success and 101 for an already verified payment. */
export const PAYMENT_OK_CODES = [100, 101];
export const PAYMENT_CALLBACK_OK = 'OK';
export const SUBSCRIPTION_AUDIT_ENTITY = 'subscription';
export const BYTES_IN_MEGABYTE = 1_048_576;
