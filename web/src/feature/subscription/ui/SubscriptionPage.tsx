'use client';

import { Chip } from '@/shared/components/base/Chip';
import { CheckboxField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import {
  ONBOARDING_LABELS,
  PERIOD_LABELS,
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_TONES,
} from '@/shared/constants/subscription-labels';
import { formatDate, formatNumber } from '@/shared/utils/format';

import { SUBSCRIPTION_TEXT as TEXT } from '../constants/subscription-text';
import type { OnboardingItem, SubscriptionOverview } from '../hooks/types';
import { useSubscriptionPage } from '../hooks/useSubscriptionPage';

import { SubscriptionInvoices } from './SubscriptionInvoices';
import { SubscriptionPlans } from './SubscriptionPlans';
import { ErrorLine, UsageMeter } from './subscription-ui';

type Page = ReturnType<typeof useSubscriptionPage>;

function CurrentPanel({
  overview,
  page,
}: {
  overview: SubscriptionOverview;
  page: Page;
}) {
  const current = overview.subscription;
  if (!current) {
    return (
      <Panel title={TEXT.CURRENT}>
        <p className="text-sm">{TEXT.NO_SUBSCRIPTION}</p>
      </Panel>
    );
  }
  const facts: [string, string][] = [
    [TEXT.PLAN, current.planName ?? TEXT.NO_VALUE],
    [TEXT.PERIOD, PERIOD_LABELS[current.period]],
    current.status === 'trial'
      ? [TEXT.TRIAL_ENDS, formatDate(current.trialEndsAt)]
      : [TEXT.PERIOD_ENDS, formatDate(current.currentPeriodEnd)],
    [TEXT.ACCESS_ENDS, formatDate(current.accessEndsAt)],
  ];
  return (
    <Panel title={TEXT.CURRENT}>
      <div className="flex flex-col gap-3">
        <div>
          <Chip
            label={SUBSCRIPTION_STATUS_LABELS[current.status]}
            tone={SUBSCRIPTION_STATUS_TONES[current.status]}
          />
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {facts.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {page.isOwner ? (
          <CheckboxField
            label={TEXT.AUTO_RENEW}
            checked={current.isAutoRenew}
            onChange={checked => page.autoRenew.run(checked)}
          />
        ) : null}
        <ErrorLine text={page.autoRenew.error} />
      </div>
    </Panel>
  );
}

function OnboardingPanel({ items }: { items: OnboardingItem[] }) {
  const done = items.filter(item => item.isDone).length;
  return (
    <Panel title={TEXT.ONBOARDING}>
      <p className="mb-2 text-sm text-muted">
        {TEXT.ONBOARDING_DONE(formatNumber(done), formatNumber(items.length))}
      </p>
      <ul className="flex flex-col gap-1 text-sm">
        {items.map(item => (
          <li key={item.step} className="flex justify-between gap-2">
            <span>{ONBOARDING_LABELS[item.step]}</span>
            <span className={item.isDone ? 'text-good' : 'text-muted'}>
              {item.isDone ? TEXT.DONE : TEXT.TODO}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** The business's own plan, usage, invoices and first steps (29.02–29.04). */
export function SubscriptionPage() {
  const page = useSubscriptionPage();
  const overview = page.overview;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {overview ? (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <CurrentPanel overview={overview} page={page} />
            <Panel title={TEXT.USAGE}>
              <div className="flex flex-col gap-3">
                <UsageMeter
                  label={TEXT.USERS}
                  used={overview.usage.activeUsers}
                  limit={overview.usage.maxUsers}
                />
                <UsageMeter
                  label={TEXT.STORAGE}
                  used={overview.usage.storageMb}
                  limit={overview.usage.maxStorageMb}
                />
                <UsageMeter
                  label={TEXT.SMS}
                  used={overview.usage.smsThisMonth}
                  limit={overview.usage.maxSmsPerMonth}
                />
              </div>
            </Panel>
            <OnboardingPanel items={overview.onboarding} />
          </div>
          <SubscriptionPlans page={page} />
          <SubscriptionInvoices
            invoices={overview.invoices}
            canPay={page.isOwner}
          />
        </>
      ) : null}
    </div>
  );
}
