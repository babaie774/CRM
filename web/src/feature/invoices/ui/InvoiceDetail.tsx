'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDate, formatNumber, formatTomans } from '@/shared/utils/format';

import {
  INVOICES_TEXT,
  KIND_LABELS,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/invoices-text';
import { useInvoiceDetail } from '../hooks/useInvoiceDetail';

import { PaymentForm } from './PaymentForm';

export function InvoiceDetail({
  id,
  aside,
}: {
  id: string;
  aside?: ReactNode;
}) {
  const detail = useInvoiceDetail(id);
  const router = useRouter();
  const [isPaying, setIsPaying] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const invoice = detail.invoice;

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !invoice)
    return <ErrorNote text={INVOICES_TEXT.NOT_FOUND} />;

  const facts: [string, string][] = [
    [INVOICES_TEXT.ISSUE_DATE, formatDate(invoice.issueDate)],
    [INVOICES_TEXT.DUE_DATE, formatDate(invoice.dueDate)],
    [INVOICES_TEXT.TOTAL, formatTomans(invoice.total)],
    [INVOICES_TEXT.PAID, formatTomans(invoice.paidTotal)],
    [INVOICES_TEXT.BALANCE, formatTomans(invoice.balance)],
  ];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={`${KIND_LABELS[invoice.kind]} ${formatNumber(invoice.number)}`}
        actions={
          <>
            {detail.canApproveDiscount ? (
              <Button
                variant="secondary"
                isBusy={detail.isApproving}
                onClick={detail.approveDiscount}
              >
                {INVOICES_TEXT.APPROVE_DISCOUNT}
              </Button>
            ) : null}
            {detail.canIssue ? (
              <Button isBusy={detail.isIssuing} onClick={detail.issue}>
                {INVOICES_TEXT.ISSUE}
              </Button>
            ) : null}
            {detail.canConvert ? (
              <Button
                variant="secondary"
                isBusy={detail.isConverting}
                onClick={() =>
                  detail.convert(newId => router.push(`/invoices/${newId}`))
                }
              >
                {INVOICES_TEXT.CONVERT}
              </Button>
            ) : null}
            {detail.canPay ? (
              <Button onClick={() => setIsPaying(true)}>
                {INVOICES_TEXT.PAY}
              </Button>
            ) : null}
            {detail.canCancel ? (
              <Button variant="danger" onClick={() => setIsCancelling(true)}>
                {INVOICES_TEXT.CANCEL}
              </Button>
            ) : null}
          </>
        }
      />
      {detail.actionError ? <ErrorNote text={detail.actionError} /> : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel title={INVOICES_TEXT.STATUS}>
          <div className="mb-3 flex flex-wrap gap-2">
            <Chip
              label={STATUS_LABELS[invoice.status]}
              tone={STATUS_TONES[invoice.status]}
            />
            {invoice.isOverdue ? (
              <Chip label={INVOICES_TEXT.OVERDUE} tone="bad" />
            ) : null}
            {invoice.needsDiscountApproval ? (
              <Chip label={INVOICES_TEXT.NEEDS_APPROVAL} tone="warn" />
            ) : null}
          </div>
          {invoice.needsDiscountApproval ? (
            <p className="mb-3 text-xs text-muted">
              {INVOICES_TEXT.NEEDS_APPROVAL_HINT}
            </p>
          ) : null}
          <p className="mb-3 text-sm">
            {INVOICES_TEXT.CONTACT}:{' '}
            <Link
              href={`/contacts/${invoice.contactId}`}
              className="font-bold hover:underline"
            >
              {invoice.contactName ?? '—'}
            </Link>
          </p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="whitespace-nowrap text-muted">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {invoice.notes ? (
            <p className="mt-3 text-sm">{invoice.notes}</p>
          ) : null}
        </Panel>
        <div className="overflow-x-auto lg:col-span-2">
          <Panel title={INVOICES_TEXT.ITEMS}>
            <table className="w-full text-sm">
              <thead className="text-muted">
                <tr>
                  {[
                    INVOICES_TEXT.ITEM_DESCRIPTION,
                    INVOICES_TEXT.QUANTITY,
                    INVOICES_TEXT.UNIT_PRICE,
                    INVOICES_TEXT.DISCOUNT,
                    INVOICES_TEXT.TOTAL,
                  ].map(head => (
                    <th
                      key={head}
                      scope="col"
                      className="py-2 text-start whitespace-nowrap"
                    >
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {detail.items.map(item => (
                  <tr key={item.id}>
                    <td className="py-2">{item.description}</td>
                    <td className="py-2 whitespace-nowrap">
                      {formatNumber(item.quantity)}
                    </td>
                    <td className="py-2 whitespace-nowrap">
                      {formatTomans(item.unitPrice)}
                    </td>
                    <td className="py-2 whitespace-nowrap">
                      {formatTomans(item.discountAmount)}
                    </td>
                    <td className="py-2 whitespace-nowrap">
                      {formatTomans(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </div>
      </div>
      {aside}
      <Modal
        title={INVOICES_TEXT.PAY}
        isOpen={isPaying}
        onClose={() => setIsPaying(false)}
      >
        <PaymentForm
          balanceRials={invoice.balance}
          isSaving={detail.isPaying}
          error={detail.payError}
          onSubmit={input => detail.pay(input, () => setIsPaying(false))}
        />
      </Modal>
      <Modal
        title={INVOICES_TEXT.CANCEL}
        isOpen={isCancelling}
        onClose={() => setIsCancelling(false)}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={event => {
            event.preventDefault();
            detail.cancel(reason, () => setIsCancelling(false));
          }}
        >
          <p className="text-sm">{INVOICES_TEXT.CANCEL_MESSAGE}</p>
          <TextField
            label={INVOICES_TEXT.CANCEL_REASON}
            value={reason}
            onChange={event => setReason(event.target.value)}
            required
          />
          {detail.cancelError ? (
            <p role="alert" className="text-sm text-danger">
              {detail.cancelError}
            </p>
          ) : null}
          <div className="flex justify-end">
            <Button type="submit" variant="danger" isBusy={detail.isCancelling}>
              {INVOICES_TEXT.CANCEL}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
