import { addDaysToDate, addMonthsToDate } from '@modules/base/core/domain/util';

import { MONTHS_IN_PERIOD } from '../constant';
import { Subscription, SubscriptionPlan } from '../entity';
import { BillingPeriod } from '../enum';

export interface CoveredPeriod {
  start: string;
  end: string;
}

export const priceOf = (
  plan: SubscriptionPlan,
  period: BillingPeriod
): number =>
  period === BillingPeriod.YEARLY ? plan.yearlyPrice : plan.monthlyPrice;

/** Last day (inclusive) of a period that starts on a date. */
export const periodEndFrom = (start: string, period: BillingPeriod): string =>
  addDaysToDate(addMonthsToDate(start, MONTHS_IN_PERIOD[period]), -1);

/** The trial or paid period end, before grace days. */
export const subscriptionEndOf = (subscription: Subscription): string | null =>
  subscription.currentPeriodEnd ?? subscription.trialEndsAt;

/** Last day the tenant may log in: the end plus the grace days (29.03). */
export const accessEndOf = (subscription: Subscription): string | null => {
  const end = subscriptionEndOf(subscription);
  return end ? addDaysToDate(end, subscription.graceDays) : null;
};

/**
 * A renewal of the same plan continues the current period; anything else
 * (a new plan, a late payment) starts today.
 */
export const coveredPeriod = (
  subscription: Subscription,
  planId: string,
  period: BillingPeriod,
  today: string
): CoveredPeriod => {
  const end = subscription.currentPeriodEnd;
  const isContinuing =
    planId === subscription.planId && end !== null && end >= today;
  const start = isContinuing ? addDaysToDate(end, 1) : today;
  return { start, end: periodEndFrom(start, period) };
};

/** Fills {name} placeholders of a message. */
export const fillText = (
  template: string,
  values: Record<string, string>
): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
