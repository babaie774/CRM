'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import {
  RISK_LABELS,
  RISK_TONES,
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_TONES,
  USAGE_OF,
} from '@/shared/constants/subscription-labels';
import {
  formatDate,
  formatDateTime,
  formatNumber,
} from '@/shared/utils/format';

import { VENDOR_PATHS, VENDOR_TEXT as TEXT } from '../constants/vendor-text';
import type {
  ChurnRisk,
  CustomerListItem,
  SubscriptionStatus,
} from '../hooks/types';
import { useCustomersPage } from '../hooks/useCustomersPage';

import { linkClass, tableShellClass } from './vendor-ui';

const STATUSES = Object.keys(
  SUBSCRIPTION_STATUS_LABELS
) as SubscriptionStatus[];
const RISKS = Object.keys(RISK_LABELS) as ChurnRisk[];

const cellsOf = (row: CustomerListItem) => [
  <div key="name" className="flex flex-col">
    <Link href={VENDOR_PATHS.customer(row.tenantId)} className={linkClass}>
      {row.name}
    </Link>
    <span dir="ltr" className="text-xs text-muted">
      {row.slug}
    </span>
  </div>,
  row.planName ?? TEXT.NO_PLAN,
  row.subscriptionStatus ? (
    <Chip
      key="status"
      label={SUBSCRIPTION_STATUS_LABELS[row.subscriptionStatus]}
      tone={SUBSCRIPTION_STATUS_TONES[row.subscriptionStatus]}
    />
  ) : (
    TEXT.NO_VALUE
  ),
  formatDate(row.endsAt),
  USAGE_OF(
    formatNumber(row.usage.activeUsers),
    formatNumber(row.usage.maxUsers)
  ),
  USAGE_OF(
    formatNumber(row.usage.smsThisMonth),
    formatNumber(row.usage.maxSmsPerMonth)
  ),
  USAGE_OF(
    formatNumber(row.usage.storageMb),
    formatNumber(row.usage.maxStorageMb)
  ),
  formatDateTime(row.usage.lastLoginAt),
  <Chip key="risk" label={RISK_LABELS[row.risk]} tone={RISK_TONES[row.risk]} />,
  formatNumber(row.openInvoices),
];

/** Customers with plan, usage, last login and churn risk (29.05). */
export function CustomersPage() {
  const page = useCustomersPage();
  const [search, setSearch] = useState(page.filter.search);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    page.setFilter({ q: search.trim() || undefined });
  };
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.CUSTOMERS}
        actions={
          <Link
            href={VENDOR_PATHS.newCustomer}
            className="inline-flex min-h-10 items-center rounded-md bg-sidebar px-4 text-sm text-sidebar-text hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-accent"
          >
            {TEXT.NEW_CUSTOMER}
          </Link>
        }
      />
      <div className="flex flex-wrap items-end gap-3">
        <form onSubmit={submit} className="flex items-end gap-2">
          <TextField
            label={TEXT.SEARCH}
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
          <Button type="submit" variant="secondary">
            {TEXT.SEARCH_BUTTON}
          </Button>
        </form>
        <div className="w-44">
          <SelectField
            label={TEXT.STATUS}
            options={[
              { value: '', label: TEXT.ALL },
              ...STATUSES.map(value => ({
                value,
                label: SUBSCRIPTION_STATUS_LABELS[value],
              })),
            ]}
            value={page.filter.status}
            onChange={event => page.setFilter({ status: event.target.value })}
          />
        </div>
        <div className="w-36">
          <SelectField
            label={TEXT.RISK}
            options={[
              { value: '', label: TEXT.ALL },
              ...RISKS.map(value => ({ value, label: RISK_LABELS[value] })),
            ]}
            value={page.filter.risk}
            onChange={event => page.setFilter({ risk: event.target.value })}
          />
        </div>
      </div>
      <div className={tableShellClass}>
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {!page.isLoading && !page.hasError && page.rows.length === 0 ? (
          <EmptyState text={TEXT.EMPTY} />
        ) : null}
        {page.rows.length > 0 ? (
          <DataTable
            caption={TEXT.CUSTOMERS}
            heads={[
              TEXT.NAME,
              TEXT.PLAN,
              TEXT.STATUS,
              TEXT.ENDS,
              TEXT.USERS,
              TEXT.SMS,
              TEXT.STORAGE,
              TEXT.LAST_LOGIN,
              TEXT.RISK,
              TEXT.OPEN_INVOICES,
            ]}
            rows={page.rows.map(row => ({
              key: row.tenantId,
              cells: cellsOf(row),
            }))}
          />
        ) : null}
      </div>
      <Pagination
        page={page.filter.page}
        limit={page.limit}
        total={page.total}
        onChange={page.setPage}
      />
    </div>
  );
}
