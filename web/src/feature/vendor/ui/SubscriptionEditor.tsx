'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import {
  PERIOD_LABELS,
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_TONES,
} from '@/shared/constants/subscription-labels';
import { formatDate } from '@/shared/utils/format';

import { VENDOR_TEXT as TEXT } from '../constants/vendor-text';
import type { BillingPeriod, CustomerDetail } from '../hooks/types';
import type { useCustomerPage } from '../hooks/useCustomerPage';

import { ErrorLine, Facts, toNumber } from './vendor-ui';

type Page = ReturnType<typeof useCustomerPage>;

const PERIODS = Object.keys(PERIOD_LABELS) as BillingPeriod[];

/** Staff changes by hand: plan, period, end date, grace, suspension (29.03). */
export function SubscriptionEditor({
  customer,
  page,
}: {
  customer: CustomerDetail;
  page: Page;
}) {
  const current = customer.subscription;
  const [planId, setPlanId] = useState('');
  const [period, setPeriod] = useState<BillingPeriod>(
    current?.period ?? 'monthly'
  );
  const [periodEnd, setPeriodEnd] = useState(current?.currentPeriodEnd ?? '');
  const [graceDays, setGraceDays] = useState(String(current?.graceDays ?? 7));
  const [isAutoRenew, setIsAutoRenew] = useState(current?.isAutoRenew ?? true);

  if (!current) {
    return (
      <Panel title={TEXT.SUBSCRIPTION}>
        <p className="text-sm">{TEXT.NO_SUBSCRIPTION}</p>
      </Panel>
    );
  }

  const tenantId = customer.tenantId;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    page.update.run({
      tenantId,
      changes: {
        planId: planId || undefined,
        period,
        currentPeriodEnd: periodEnd || undefined,
        graceDays: toNumber(graceDays, current.graceDays),
        isAutoRenew,
      },
    });
  };
  const setStatus = (status: 'active' | 'suspended' | 'cancelled') =>
    page.update.run({ tenantId, changes: { status } });
  const isStopped =
    current.status === 'suspended' || current.status === 'cancelled';

  return (
    <Panel title={TEXT.SUBSCRIPTION}>
      <div className="flex flex-col gap-3">
        <div>
          <Chip
            label={SUBSCRIPTION_STATUS_LABELS[current.status]}
            tone={SUBSCRIPTION_STATUS_TONES[current.status]}
          />
        </div>
        <Facts
          items={[
            [TEXT.PLAN, current.planName ?? TEXT.NO_VALUE],
            [TEXT.PERIOD, PERIOD_LABELS[current.period]],
            [TEXT.TRIAL_END, formatDate(current.trialEndsAt)],
            [TEXT.PERIOD_END, formatDate(current.currentPeriodEnd)],
            [TEXT.ACCESS_END, formatDate(current.accessEndsAt)],
          ]}
        />
        <form onSubmit={submit} className="flex flex-col gap-3">
          <SelectField
            label={TEXT.CHANGE_PLAN}
            options={[
              { value: '', label: TEXT.KEEP },
              ...page.plans.map(plan => ({ value: plan.id, label: plan.name })),
            ]}
            value={planId}
            onChange={event => setPlanId(event.target.value)}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <SelectField
              label={TEXT.PERIOD}
              options={PERIODS.map(value => ({
                value,
                label: PERIOD_LABELS[value],
              }))}
              value={period}
              onChange={event => setPeriod(event.target.value as BillingPeriod)}
            />
            <TextField
              label={TEXT.PERIOD_END}
              type="date"
              value={periodEnd}
              onChange={event => setPeriodEnd(event.target.value)}
            />
            <TextField
              label={TEXT.GRACE_DAYS}
              type="number"
              min={0}
              max={60}
              value={graceDays}
              onChange={event => setGraceDays(event.target.value)}
            />
          </div>
          <CheckboxField
            label={TEXT.AUTO_RENEW}
            checked={isAutoRenew}
            onChange={setIsAutoRenew}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" isBusy={page.update.isBusy}>
              {TEXT.SAVE}
            </Button>
            {isStopped ? (
              <Button
                variant="secondary"
                isBusy={page.update.isBusy}
                onClick={() => setStatus('active')}
              >
                {TEXT.REACTIVATE}
              </Button>
            ) : (
              <Button
                variant="danger"
                isBusy={page.update.isBusy}
                onClick={() => setStatus('suspended')}
              >
                {TEXT.SUSPEND}
              </Button>
            )}
            {current.status !== 'cancelled' ? (
              <Button
                variant="ghost"
                isBusy={page.update.isBusy}
                onClick={() => setStatus('cancelled')}
              >
                {TEXT.CANCEL_SUB}
              </Button>
            ) : null}
          </div>
          {page.isUpdated && !page.update.isBusy ? (
            <p role="status" className="text-sm">
              {TEXT.SAVED}
            </p>
          ) : null}
          <ErrorLine text={page.update.error} />
        </form>
      </div>
    </Panel>
  );
}
