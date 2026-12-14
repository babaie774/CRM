import { Subscription } from '../entity';
import { BillingPeriod, SubscriptionStatus } from '../enum';

import {
  accessEndOf,
  coveredPeriod,
  fillText,
  periodEndFrom,
} from './billing.util';

const subscription = (values: Partial<Subscription>): Subscription =>
  ({
    planId: 'plan-a',
    status: SubscriptionStatus.ACTIVE,
    trialEndsAt: null,
    currentPeriodEnd: null,
    graceDays: 7,
    ...values,
  }) as Subscription;

describe('billing periods', () => {
  it('ends the day before the same date next month or year', () => {
    expect(periodEndFrom('2026-12-14', BillingPeriod.MONTHLY)).toBe(
      '2027-01-13'
    );
    expect(periodEndFrom('2026-12-14', BillingPeriod.YEARLY)).toBe(
      '2027-12-13'
    );
  });

  it('continues an unfinished period of the same plan', () => {
    const covered = coveredPeriod(
      subscription({ currentPeriodEnd: '2026-12-20' }),
      'plan-a',
      BillingPeriod.MONTHLY,
      '2026-12-14'
    );
    expect(covered).toEqual({ start: '2026-12-21', end: '2027-01-20' });
  });

  it('starts today for a new plan or a late payment', () => {
    const late = subscription({ currentPeriodEnd: '2026-12-01' });
    expect(
      coveredPeriod(late, 'plan-a', BillingPeriod.MONTHLY, '2026-12-14').start
    ).toBe('2026-12-14');
    const running = subscription({ currentPeriodEnd: '2026-12-20' });
    expect(
      coveredPeriod(running, 'plan-b', BillingPeriod.MONTHLY, '2026-12-14')
        .start
    ).toBe('2026-12-14');
  });

  it('adds the grace days to the trial or period end', () => {
    expect(accessEndOf(subscription({ trialEndsAt: '2026-12-28' }))).toBe(
      '2027-01-04'
    );
    expect(accessEndOf(subscription({}))).toBeNull();
  });

  it('fills message placeholders and keeps unknown ones', () => {
    expect(fillText('{a} and {b}', { a: 'x' })).toBe('x and {b}');
  });
});
