'use client';

import { Button } from '@/shared/components/base/Button';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatNumber, formatTomans } from '@/shared/utils/format';

import { SUBSCRIPTION_TEXT as TEXT } from '../constants/subscription-text';
import type { SubscriptionPlan } from '../hooks/types';
import type { useSubscriptionPage } from '../hooks/useSubscriptionPage';

import { ErrorLine } from './subscription-ui';

type Page = ReturnType<typeof useSubscriptionPage>;

const priceText = (rials: number): string =>
  rials > 0 ? formatTomans(rials) : TEXT.FREE;

function PlanCard({
  plan,
  isCurrent,
  page,
}: {
  plan: SubscriptionPlan;
  isCurrent: boolean;
  page: Page;
}) {
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-line p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold">{plan.name}</h3>
        {isCurrent ? (
          <span className="text-xs text-good">{TEXT.CURRENT_PLAN}</span>
        ) : null}
      </div>
      {plan.description ? (
        <p className="text-sm text-muted">{plan.description}</p>
      ) : null}
      <p className="text-sm">
        {TEXT.PLAN_LIMITS(
          formatNumber(plan.maxUsers),
          formatNumber(plan.maxStorageMb),
          formatNumber(plan.maxSmsPerMonth)
        )}
      </p>
      <dl className="grid grid-cols-2 gap-1 text-sm">
        <dt className="text-muted">{TEXT.MONTHLY_PRICE}</dt>
        <dd>{priceText(plan.monthlyPrice)}</dd>
        <dt className="text-muted">{TEXT.YEARLY_PRICE}</dt>
        <dd>{priceText(plan.yearlyPrice)}</dd>
      </dl>
      {page.isOwner ? (
        <div className="mt-auto flex flex-wrap gap-2">
          {plan.monthlyPrice > 0 ? (
            <Button
              variant="secondary"
              isBusy={page.buy.isBusy}
              onClick={() => page.buy.start(plan.id, 'monthly')}
            >
              {TEXT.BUY_MONTHLY}
            </Button>
          ) : null}
          {plan.yearlyPrice > 0 ? (
            <Button
              isBusy={page.buy.isBusy}
              onClick={() => page.buy.start(plan.id, 'yearly')}
            >
              {TEXT.BUY_YEARLY}
            </Button>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

/** Plans on sale; buying issues an invoice and opens its pay page (29.01). */
export function SubscriptionPlans({ page }: { page: Page }) {
  const overview = page.overview;
  if (!overview) return null;
  return (
    <Panel title={TEXT.PLANS}>
      <div className="flex flex-col gap-3">
        {!page.isOwner ? (
          <p className="text-sm text-muted">{TEXT.OWNER_ONLY}</p>
        ) : null}
        {!overview.isOnlinePaymentReady ? (
          <p className="text-sm text-muted">{TEXT.OFFLINE_NOTE}</p>
        ) : null}
        <ErrorLine text={page.buy.error} />
        {overview.plans.length === 0 ? (
          <EmptyState text={TEXT.PLANS_EMPTY} />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {overview.plans.map(plan => (
              <PlanCard
                key={plan.id}
                plan={plan}
                isCurrent={overview.subscription?.planId === plan.id}
                page={page}
              />
            ))}
          </ul>
        )}
      </div>
    </Panel>
  );
}
