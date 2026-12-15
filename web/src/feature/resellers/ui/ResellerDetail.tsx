'use client';

import Link from 'next/link';
import { type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { EmptyState, LoadingRows } from '@/shared/components/base/StateViews';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { formatDate, formatTomans } from '@/shared/utils/format';

import {
  RESELLER_PATHS,
  RESELLER_TEXT as TEXT,
} from '../constants/resellers-text';
import { useResellerDetail } from '../hooks/useResellers';

import { ResellerInvoicesView, ResellerSummaryView } from './ResellerFigures';

const linkClass =
  'inline-flex min-h-6 items-center text-accent-strong underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** One reseller: figures, customers and their invoices (25.10). */
export function ResellerDetail({ id }: { id: string }) {
  const page = useResellerDetail(id);
  const customer = useContactOptions();

  const assign = (event: FormEvent) => {
    event.preventDefault();
    if (!customer.selected) return;
    page.assign.run(
      { resellerId: id, contactId: customer.selected.value },
      () => customer.setSelected(null)
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={page.reseller?.contactName ?? TEXT.TITLE} />
      <Link href={RESELLER_PATHS.list} className={linkClass}>
        {TEXT.BACK}
      </Link>
      {page.reseller?.region ? (
        <p className="text-sm text-muted">{page.reseller.region}</p>
      ) : null}
      <ResellerSummaryView
        range={page.range}
        summary={page.summary}
        error={page.summaryError}
      />
      <Panel title={TEXT.CUSTOMER_LIST}>
        {page.isLoading ? <LoadingRows /> : null}
        {!page.isLoading && page.customers.length === 0 ? (
          <EmptyState text={TEXT.NO_CUSTOMERS} />
        ) : null}
        <ul className="flex flex-col divide-y divide-line text-sm">
          {page.customers.map(row => (
            <li
              key={row.contactId}
              className="flex flex-wrap items-center gap-3 py-2"
            >
              <Link
                href={RESELLER_PATHS.contact(row.contactId)}
                className={linkClass}
              >
                {row.name ?? '—'}
              </Link>
              <span className="text-muted">
                {TEXT.PAID_TOTAL}: {formatTomans(row.paidTotal)} · {TEXT.SINCE}{' '}
                {formatDate(row.assignedAt)}
              </span>
              <Button
                variant="ghost"
                isBusy={page.release.isBusy}
                aria-label={`${TEXT.RELEASE} ${row.name ?? ''}`}
                onClick={() => page.release.run(row.contactId)}
              >
                {TEXT.RELEASE}
              </Button>
            </li>
          ))}
        </ul>
        <form onSubmit={assign} className="mt-3 flex flex-col gap-3">
          <SearchSelect
            label={TEXT.CUSTOMER}
            options={customer.options}
            selected={customer.selected}
            emptyText={TEXT.NO_CONTACT}
            onSearch={customer.setSearch}
            onSelect={customer.setSelected}
          />
          <FormFooter
            label={TEXT.ASSIGN}
            isSaving={page.assign.isBusy}
            error={page.assign.error ?? page.release.error}
          />
        </form>
      </Panel>
      <ResellerInvoicesView
        invoices={page.invoices}
        total={page.invoiceTotal}
        page={page.page}
        onPage={page.setPage}
        hasLinks
      />
    </div>
  );
}
