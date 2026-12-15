'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { DataTable } from '@/shared/components/base/DataTable';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatTomans } from '@/shared/utils/format';

import {
  DIRECTION_LABELS,
  INVOICES_TEXT as TEXT,
  METHOD_LABELS,
  NEW_PAYMENT_TEXT,
  PAYMENT_PATHS,
} from '../constants/invoices-text';
import { usePaymentList } from '../hooks/usePaymentList';

const linkClass =
  'inline-flex min-h-9 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** Receipts and refunds with their reference numbers (18.07). */
export function PaymentListPage() {
  const list = usePaymentList();
  const [deleting, setDeleting] = useState<string | null>(null);
  const items = list.result?.items ?? [];
  const heads = [
    TEXT.PAID_AT,
    TEXT.CONTACT,
    TEXT.DIRECTION,
    TEXT.AMOUNT,
    TEXT.METHOD,
    TEXT.REFERENCE,
    TEXT.ALLOCATED,
    ...(list.canDelete ? [TEXT.PAYMENT_DELETE] : []),
  ];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.PAYMENT_LIST}
        actions={
          <>
            <Link
              href={PAYMENT_PATHS.create}
              className="inline-flex min-h-10 items-center rounded-lg bg-sidebar px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-accent"
            >
              {NEW_PAYMENT_TEXT.NEW}
            </Link>
            <Link
              href={PAYMENT_PATHS.statement(
                list.contact.selected?.value,
                list.contact.selected?.label
              )}
              className="inline-flex min-h-10 items-center rounded-lg border border-line bg-surface px-4 text-sm hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
            >
              {TEXT.STATEMENT}
            </Link>
          </>
        }
      />
      <div className="rounded-lg border border-line bg-surface p-4 sm:max-w-md">
        <SearchSelect
          label={TEXT.FILTER_CONTACT}
          options={list.contact.options}
          selected={list.contact.selected}
          emptyText={TEXT.CONTACT_EMPTY}
          onSearch={list.contact.setSearch}
          onSelect={list.setContact}
        />
      </div>
      <section className="rounded-lg border border-line bg-surface">
        {list.isLoading ? <LoadingRows /> : null}
        {list.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {list.result && items.length === 0 ? (
          <EmptyState text={TEXT.PAYMENT_LIST_EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <DataTable
            caption={TEXT.PAYMENT_LIST}
            heads={heads}
            rows={items.map(payment => ({
              key: payment.id,
              cells: [
                formatDate(payment.paidAt),
                <Link
                  key="contact"
                  href={PAYMENT_PATHS.contact(payment.contactId)}
                  className={linkClass}
                >
                  {payment.contactName ?? '—'}
                </Link>,
                DIRECTION_LABELS[payment.direction],
                formatTomans(payment.amount),
                METHOD_LABELS[payment.method],
                <span key="reference" dir="ltr">
                  {payment.reference ?? '—'}
                </span>,
                payment.unallocatedAmount > 0
                  ? `${formatTomans(payment.allocatedAmount)} · ${TEXT.UNALLOCATED} ${formatTomans(payment.unallocatedAmount)}`
                  : formatTomans(payment.allocatedAmount),
                ...(list.canDelete
                  ? [
                      <Button
                        key="delete"
                        variant="ghost"
                        onClick={() => setDeleting(payment.id)}
                      >
                        {TEXT.PAYMENT_DELETE}
                      </Button>,
                    ]
                  : []),
              ],
            }))}
          />
        ) : null}
      </section>
      {list.result ? (
        <Pagination
          page={list.page}
          limit={list.result.limit}
          total={list.result.total}
          onChange={list.setPage}
        />
      ) : null}
      <ConfirmModal
        title={TEXT.PAYMENT_DELETE}
        message={TEXT.PAYMENT_DELETE_CONFIRM}
        confirmLabel={TEXT.PAYMENT_DELETE}
        isOpen={deleting !== null}
        isBusy={list.remove.isBusy}
        error={list.remove.error}
        onConfirm={() =>
          deleting && list.remove.run(deleting, () => setDeleting(null))
        }
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
