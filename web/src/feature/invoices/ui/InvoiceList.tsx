'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import { StatCard } from '@/shared/components/base/StatCard';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import {
  formatDate,
  formatNumber,
  formatTomans,
  formatTomansShort,
} from '@/shared/utils/format';

import {
  INVOICES_TEXT,
  KIND_LABELS,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/invoices-text';
import { useInvoiceList } from '../hooks/useInvoiceList';

import { InvoiceForm } from './InvoiceForm';
import { InvoiceSearchBar } from './InvoiceSearchBar';
import { COMMON_TEXT } from '@/shared/constants/common-text';

const FILTERS = [
  { id: 'all', label: INVOICES_TEXT.ALL, kind: undefined, overdue: undefined },
  {
    id: 'invoice',
    label: KIND_LABELS.invoice,
    kind: 'invoice',
    overdue: undefined,
  },
  { id: 'quote', label: KIND_LABELS.quote, kind: 'quote', overdue: undefined },
  {
    id: 'overdue',
    label: INVOICES_TEXT.OVERDUE,
    kind: 'invoice',
    overdue: 'true',
  },
];

export function InvoiceList() {
  const list = useInvoiceList();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const items = list.result?.items ?? [];
  const activeFilter = list.isOverdue ? 'overdue' : list.kind || 'all';
  const summary = list.summary;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={INVOICES_TEXT.TITLE}
        actions={
          <Button onClick={() => setIsCreating(true)}>
            {INVOICES_TEXT.NEW}
          </Button>
        }
      />
      {summary ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={INVOICES_TEXT.SUMMARY_OUTSTANDING}
            value={formatTomansShort(summary.outstandingAmount)}
          />
          <StatCard
            label={INVOICES_TEXT.SUMMARY_OVERDUE}
            value={formatTomansShort(summary.overdueAmount)}
            note={COMMON_TEXT.INVOICE_COUNT(formatNumber(summary.overdueCount))}
            isAlert={summary.overdueCount > 0}
          />
          <StatCard
            label={INVOICES_TEXT.SUMMARY_RECEIVED}
            value={formatTomansShort(summary.receivedThisMonthAmount)}
          />
          <StatCard
            label={INVOICES_TEXT.SUMMARY_QUOTES}
            value={formatTomansShort(summary.openQuoteAmount)}
            note={COMMON_TEXT.QUOTE_COUNT(formatNumber(summary.openQuoteCount))}
          />
        </div>
      ) : null}
      <InvoiceSearchBar
        number={list.number}
        issuedFrom={list.issuedFrom}
        issuedTo={list.issuedTo}
        onChange={list.setSearch}
      />
      <section className="rounded-lg border border-line bg-surface">
        <div
          role="tablist"
          aria-label={INVOICES_TEXT.FILTER_LABEL}
          className="flex gap-1 overflow-x-auto border-b border-line px-2"
        >
          {FILTERS.map(filter => (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === filter.id}
              onClick={() =>
                list.setFilter({ kind: filter.kind, overdue: filter.overdue })
              }
              className="min-h-11 border-b-2 border-transparent px-3 text-sm whitespace-nowrap text-muted focus-visible:outline-2 focus-visible:outline-accent aria-selected:border-sidebar aria-selected:font-bold aria-selected:text-ink"
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="overflow-x-auto">
          {list.isLoading ? <LoadingRows /> : null}
          {list.hasError ? <ErrorNote text={INVOICES_TEXT.LOAD_ERROR} /> : null}
          {list.result && items.length === 0 ? (
            <EmptyState text={INVOICES_TEXT.EMPTY} />
          ) : null}
          {items.length > 0 ? (
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-page text-muted">
                <tr>
                  {[
                    INVOICES_TEXT.NUMBER,
                    INVOICES_TEXT.CONTACT,
                    INVOICES_TEXT.ISSUE_DATE,
                    INVOICES_TEXT.TOTAL,
                    INVOICES_TEXT.BALANCE,
                    INVOICES_TEXT.STATUS,
                  ].map(head => (
                    <th
                      key={head}
                      scope="col"
                      className="px-4 py-2 text-start whitespace-nowrap"
                    >
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map(invoice => (
                  <tr key={invoice.id} className="hover:bg-page">
                    <td className="px-4 py-2 font-bold whitespace-nowrap">
                      <Link
                        href={`/invoices/${invoice.id}`}
                        className="hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        {KIND_LABELS[invoice.kind]}{' '}
                        {formatNumber(invoice.number)}
                      </Link>
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      {invoice.contactName ?? '—'}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-muted">
                      {formatDate(invoice.issueDate)}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      {formatTomans(invoice.total)}
                    </td>
                    <td
                      className={`px-4 py-2 whitespace-nowrap ${invoice.isOverdue ? 'font-bold text-danger' : ''}`}
                    >
                      {formatTomans(invoice.balance)}
                    </td>
                    <td className="px-4 py-2">
                      <Chip
                        label={
                          invoice.isOverdue
                            ? INVOICES_TEXT.OVERDUE
                            : STATUS_LABELS[invoice.status]
                        }
                        tone={
                          invoice.isOverdue
                            ? 'bad'
                            : STATUS_TONES[invoice.status]
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>
      </section>
      {list.result ? (
        <Pagination
          page={list.page}
          limit={list.result.limit}
          total={list.result.total}
          onChange={list.setPage}
        />
      ) : null}
      <Modal
        title={INVOICES_TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <InvoiceForm
          onSaved={invoice => router.push(`/invoices/${invoice.id}`)}
        />
      </Modal>
    </div>
  );
}
