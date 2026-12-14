'use client';

import Link from 'next/link';

import { Panel } from '@/shared/components/base/Panel';
import { EmptyState, ErrorNote } from '@/shared/components/base/StateViews';
import { formatDate, formatTomans } from '@/shared/utils/format';

import {
  RESELLER_PATHS,
  RESELLER_TEXT as TEXT,
} from '../constants/resellers-text';
import { usePortalReseller } from '../hooks/useResellers';

import { ResellerInvoicesView, ResellerSummaryView } from './ResellerFigures';

/** The reseller's own customers, sales and commission (25.10). */
export function PortalResellerPage() {
  const page = usePortalReseller();

  if (page.isLoading) {
    return (
      <p role="status" className="text-sm text-muted">
        {TEXT.LOADING}
      </p>
    );
  }
  if (page.error) return <ErrorNote text={page.error} />;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{TEXT.PORTAL_TITLE}</h1>
      <Link
        href={RESELLER_PATHS.portalHome}
        className="inline-flex min-h-6 items-center text-info hover:underline focus-visible:outline-2 focus-visible:outline-accent"
      >
        {TEXT.BACK_PORTAL}
      </Link>
      <ResellerSummaryView
        range={page.range}
        summary={page.summary}
        error={page.summaryError}
      />
      <Panel title={TEXT.CUSTOMER_LIST}>
        {page.customers.length === 0 ? (
          <EmptyState text={TEXT.NO_CUSTOMERS} />
        ) : (
          <ul className="flex flex-col divide-y divide-line text-sm">
            {page.customers.map(row => (
              <li
                key={row.contactId}
                className="flex flex-wrap items-center gap-3 py-2"
              >
                <span className="font-bold">{row.name ?? '—'}</span>
                <span className="text-muted">
                  {TEXT.PAID_TOTAL}: {formatTomans(row.paidTotal)} ·{' '}
                  {TEXT.SINCE} {formatDate(row.assignedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <ResellerInvoicesView
        invoices={page.invoices}
        total={page.invoiceTotal}
        page={page.page}
        onPage={page.setPage}
        hasLinks={false}
      />
    </div>
  );
}
