import Link from 'next/link';

import { DataTable } from '@/shared/components/base/DataTable';
import { TextField } from '@/shared/components/base/Field';
import { Pagination } from '@/shared/components/base/Pagination';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState, ErrorNote } from '@/shared/components/base/StateViews';
import { formatDate, formatNumber, formatTomans } from '@/shared/utils/format';

import {
  RESELLER_INVOICE_STATUS,
  RESELLER_PATHS,
  RESELLER_TEXT as TEXT,
} from '../constants/resellers-text';
import type { ResellerInvoice, ResellerSummary } from '../hooks/types';

const PAGE_LIMIT = 30;
const linkClass =
  'inline-flex min-h-6 min-w-6 items-center justify-center text-accent-strong underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

interface RangeState {
  from: string;
  setFrom: (value: string) => void;
  to: string;
  setTo: (value: string) => void;
}

/** Sales and commission in a date range. */
export function ResellerSummaryView({
  range,
  summary,
  error,
}: {
  range: RangeState;
  summary: ResellerSummary | null;
  error?: string;
}) {
  const tiles = summary
    ? [
        { label: TEXT.SALES, value: formatTomans(summary.sales) },
        { label: TEXT.COMMISSION, value: formatTomans(summary.commission) },
        { label: TEXT.CUSTOMERS, value: formatNumber(summary.customers) },
        { label: TEXT.PAYING, value: formatNumber(summary.payingCustomers) },
      ]
    : [];
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.FROM}
          type="date"
          value={range.from}
          onChange={event => range.setFrom(event.target.value)}
        />
        <TextField
          label={TEXT.TO}
          type="date"
          value={range.to}
          onChange={event => range.setTo(event.target.value)}
        />
      </div>
      {error ? <ErrorNote text={error} /> : null}
      {summary ? (
        <dl className="grid gap-3 sm:grid-cols-4">
          {tiles.map(tile => (
            <div
              key={tile.label}
              className="rounded-lg border border-line bg-surface p-3"
            >
              <dt className="text-sm text-muted">{tile.label}</dt>
              <dd className="font-bold">{tile.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

/** Issued invoices of the reseller's customers. */
export function ResellerInvoicesView({
  invoices,
  total,
  page,
  onPage,
  hasLinks,
}: {
  invoices: ResellerInvoice[];
  total: number;
  page: number;
  onPage: (page: number) => void;
  hasLinks: boolean;
}) {
  return (
    <Panel title={TEXT.INVOICES}>
      {invoices.length === 0 ? (
        <EmptyState text={TEXT.NO_INVOICES} />
      ) : (
        <DataTable
          caption={TEXT.INVOICES}
          heads={[
            TEXT.NUMBER,
            TEXT.CUSTOMER,
            TEXT.DATE,
            TEXT.TOTAL,
            TEXT.PAID,
            TEXT.STATUS,
          ]}
          rows={invoices.map(invoice => ({
            key: invoice.id,
            cells: [
              hasLinks ? (
                <Link
                  key="n"
                  href={RESELLER_PATHS.invoice(invoice.id)}
                  className={linkClass}
                >
                  {formatNumber(invoice.number)}
                </Link>
              ) : (
                formatNumber(invoice.number)
              ),
              invoice.contactName ?? '—',
              formatDate(invoice.issueDate),
              formatTomans(invoice.total),
              formatTomans(invoice.paidTotal),
              RESELLER_INVOICE_STATUS[invoice.status] ?? invoice.status,
            ],
          }))}
        />
      )}
      <Pagination
        page={page}
        limit={PAGE_LIMIT}
        total={total}
        onChange={onPage}
      />
    </Panel>
  );
}
