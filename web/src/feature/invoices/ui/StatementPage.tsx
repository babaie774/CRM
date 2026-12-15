'use client';

import Link from 'next/link';

import { DataTable } from '@/shared/components/base/DataTable';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber, formatTomans } from '@/shared/utils/format';

import {
  INVOICES_TEXT as TEXT,
  PAYMENT_PATHS,
  ROW_TYPE_LABELS,
} from '../constants/invoices-text';
import type { StatementRow } from '../hooks/types';
import { useStatement } from '../hooks/useStatement';

const linkClass =
  'inline-flex min-h-9 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

const HEADS = [
  TEXT.STATEMENT_DATE,
  TEXT.STATEMENT_DOCUMENT,
  TEXT.STATEMENT_DEBIT,
  TEXT.STATEMENT_CREDIT,
  TEXT.STATEMENT_BALANCE,
];

function documentCell(row: StatementRow) {
  if (row.rowType === 'invoice') {
    return (
      <Link
        key="document"
        href={PAYMENT_PATHS.invoice(row.documentId)}
        className={linkClass}
      >
        {TEXT.STATEMENT_INVOICE(formatNumber(row.invoiceNumber ?? 0))}
      </Link>
    );
  }
  return ROW_TYPE_LABELS[row.rowType];
}

/** A contact's statement, with a running balance (18.10). */
export function StatementPage() {
  const statement = useStatement();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.STATEMENT} />
      <div className="rounded-lg border border-line bg-surface p-4 sm:max-w-md">
        <SearchSelect
          label={TEXT.FILTER_CONTACT}
          options={statement.contact.options}
          selected={statement.contact.selected}
          emptyText={TEXT.CONTACT_EMPTY}
          onSearch={statement.contact.setSearch}
          onSelect={statement.setContact}
        />
      </div>
      <section className="rounded-lg border border-line bg-surface">
        {!statement.contactId ? (
          <EmptyState text={TEXT.STATEMENT_PICK} />
        ) : null}
        {statement.isLoading ? <LoadingRows /> : null}
        {statement.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {statement.contactId &&
        !statement.isLoading &&
        statement.rows.length === 0 ? (
          <EmptyState text={TEXT.STATEMENT_EMPTY} />
        ) : null}
        {statement.rows.length > 0 ? (
          <>
            <DataTable
              caption={TEXT.STATEMENT}
              heads={HEADS}
              rows={statement.rows.map((row, index) => ({
                key: `${row.documentId}-${index}`,
                cells: [
                  formatDate(row.date),
                  documentCell(row),
                  row.debit ? formatTomans(row.debit) : '—',
                  row.credit ? formatTomans(row.credit) : '—',
                  formatTomans(row.balance),
                ],
              }))}
            />
            <p className="border-t border-line px-4 py-3 text-sm">
              {TEXT.STATEMENT_FINAL}:{' '}
              <strong>{formatTomans(statement.finalBalance)}</strong>
              <span className="ms-2 text-xs text-muted">
                {TEXT.STATEMENT_HINT}
              </span>
            </p>
          </>
        ) : null}
      </section>
    </div>
  );
}
