'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { StatCard } from '@/shared/components/base/StatCard';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import {
  ONBOARDING_LABELS,
  RISK_LABELS,
  RISK_TONES,
  USAGE_OF,
} from '@/shared/constants/subscription-labels';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  SUPPORT_DEFAULT_HOURS,
  SUPPORT_MAX_HOURS,
  VENDOR_TEXT as TEXT,
} from '../constants/vendor-text';
import type { CustomerDetail } from '../hooks/types';
import { useCustomerPage } from '../hooks/useCustomerPage';

import { CustomerUsagePanel } from './CustomerUsagePanel';
import { CustomerInvoices } from './CustomerInvoices';
import { SubscriptionEditor } from './SubscriptionEditor';
import { ErrorLine, toNumber } from './vendor-ui';

type Page = ReturnType<typeof useCustomerPage>;

function SupportRequest({ page }: { page: Page }) {
  const [reason, setReason] = useState('');
  const [hours, setHours] = useState(String(SUPPORT_DEFAULT_HOURS));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    page.support.run({
      tenantId: page.tenantId,
      reason: reason.trim(),
      hours: toNumber(hours, SUPPORT_DEFAULT_HOURS),
    });
  };
  return (
    <Panel title={TEXT.REQUEST_SUPPORT}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <TextField
          label={TEXT.REASON}
          required
          minLength={5}
          maxLength={300}
          value={reason}
          onChange={event => setReason(event.target.value)}
        />
        <div className="w-40">
          <TextField
            label={TEXT.HOURS}
            type="number"
            min={1}
            max={SUPPORT_MAX_HOURS}
            value={hours}
            onChange={event => setHours(event.target.value)}
          />
        </div>
        <div>
          <Button
            type="submit"
            variant="secondary"
            isBusy={page.support.isBusy}
          >
            {TEXT.SEND_REQUEST}
          </Button>
        </div>
        {page.isSupportSent ? (
          <p role="status" className="text-sm">
            {TEXT.REQUEST_SENT}
          </p>
        ) : null}
        <ErrorLine text={page.support.error} />
      </form>
    </Panel>
  );
}

function UsageCards({ customer }: { customer: CustomerDetail }) {
  const usage = customer.usage;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label={TEXT.USERS}
        value={USAGE_OF(
          formatNumber(usage.activeUsers),
          formatNumber(usage.maxUsers)
        )}
      />
      <StatCard
        label={TEXT.SMS}
        value={USAGE_OF(
          formatNumber(usage.smsThisMonth),
          formatNumber(usage.maxSmsPerMonth)
        )}
      />
      <StatCard
        label={TEXT.STORAGE}
        value={USAGE_OF(
          formatNumber(usage.storageMb),
          formatNumber(usage.maxStorageMb)
        )}
      />
      <StatCard
        label={TEXT.LAST_LOGIN}
        value={formatDateTime(usage.lastLoginAt)}
        isAlert={customer.risk === 'high'}
      />
    </div>
  );
}

/** One customer: subscription, usage, invoices, first steps, support (29.03–29.06). */
export function CustomerPage({ tenantId }: { tenantId: string }) {
  const page = useCustomerPage(tenantId);
  const customer = page.customer;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={customer?.name ?? TEXT.CUSTOMERS} />
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {customer ? (
        <>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span dir="ltr" className="text-muted">
              {customer.slug}
            </span>
            <span>{TEXT.RISK}</span>
            <Chip
              label={RISK_LABELS[customer.risk]}
              tone={RISK_TONES[customer.risk]}
            />
          </div>
          <UsageCards customer={customer} />
          <CustomerUsagePanel tenantId={tenantId} />
          <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
            <SubscriptionEditor
              key={customer.subscription?.id ?? 'none'}
              customer={customer}
              page={page}
            />
            <Panel title={TEXT.ONBOARDING}>
              <ul className="flex flex-col gap-1 text-sm">
                {customer.onboarding.map(item => (
                  <li key={item.step} className="flex justify-between gap-2">
                    <span>{ONBOARDING_LABELS[item.step]}</span>
                    <span className={item.isDone ? 'text-good' : 'text-muted'}>
                      {item.isDone ? TEXT.DONE : TEXT.TODO}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
          <CustomerInvoices customer={customer} page={page} />
          <SupportRequest page={page} />
        </>
      ) : null}
    </div>
  );
}
