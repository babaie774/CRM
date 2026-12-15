'use client';

import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { INVOICES_TEXT, KIND_LABELS } from '../constants/invoices-text';
import { useInvoiceDetail } from '../hooks/useInvoiceDetail';
import { useInvoiceExtras } from '../hooks/useInvoiceExtras';

import { CancelInvoiceModal } from './CancelInvoiceModal';
import { InstallmentsPanel } from './InstallmentsPanel';
import { InvoiceForm } from './InvoiceForm';
import { InvoiceItemsTable } from './InvoiceItemsTable';
import { InvoiceSummaryPanel } from './InvoiceSummaryPanel';
import { InvoicePaymentsPanel } from './InvoicePaymentsPanel';
import { PaymentForm } from './PaymentForm';
import { QuoteVersionPanel } from './QuoteVersionPanel';

export function InvoiceDetail({
  id,
  aside,
}: {
  id: string;
  aside?: ReactNode;
}) {
  const detail = useInvoiceDetail(id);
  const extras = useInvoiceExtras(id);
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const invoice = detail.invoice;

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !invoice)
    return <ErrorNote text={INVOICES_TEXT.NOT_FOUND} />;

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
              <Button variant="secondary" onClick={() => setIsEditing(true)}>
                {INVOICES_TEXT.EDIT}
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
        <InvoiceSummaryPanel invoice={invoice} />
        <div className="lg:col-span-2">
          <InvoiceItemsTable items={detail.items} />
        </div>
      </div>
      {invoice.kind === 'quote' ? (
        <QuoteVersionPanel
          invoice={invoice}
          revise={extras.revise}
          decide={extras.decide}
        />
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
          <InstallmentsPanel
            invoiceId={invoice.id}
            canPlan={detail.canPay}
            installments={extras.installments}
            plan={extras.plan}
          />
          <InvoicePaymentsPanel
            payments={extras.payments}
            canDelete={extras.isManager}
            remove={extras.removePayment}
          />
        </div>
      )}
      {aside}
      <Modal
        title={INVOICES_TEXT.EDIT}
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
      >
        <InvoiceForm
          key={invoice.id}
          initial={{ invoice, items: detail.items }}
          onSaved={() => setIsEditing(false)}
        />
      </Modal>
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
      <CancelInvoiceModal
        isOpen={isCancelling}
        isBusy={detail.isCancelling}
        error={detail.cancelError}
        onCancel={reason => detail.cancel(reason, () => setIsCancelling(false))}
        onClose={() => setIsCancelling(false)}
      />
    </div>
  );
}
