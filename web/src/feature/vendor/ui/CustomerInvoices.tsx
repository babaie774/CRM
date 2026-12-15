'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import {
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_TONES,
  PERIOD_LABELS,
} from '@/shared/constants/subscription-labels';
import { formatDate, formatTomans } from '@/shared/utils/format';

import { VENDOR_PATHS, VENDOR_TEXT as TEXT } from '../constants/vendor-text';
import type {
  BillingPeriod,
  CustomerDetail,
  SubscriptionInvoice,
} from '../hooks/types';
import type { useCustomerPage } from '../hooks/useCustomerPage';

import { ErrorLine } from './vendor-ui';

type Page = ReturnType<typeof useCustomerPage>;

const PERIODS = Object.keys(PERIOD_LABELS) as BillingPeriod[];

function InvoiceActions({
  invoice,
  page,
  onSettle,
}: {
  invoice: SubscriptionInvoice;
  page: Page;
  onSettle: () => void;
}) {
  const [isCopied, setIsCopied] = useState(false);
  if (invoice.status !== 'open') return invoice.note ?? TEXT.NO_VALUE;
  const copy = () =>
    void navigator.clipboard
      .writeText(VENDOR_PATHS.payLink(window.location.origin, invoice.payToken))
      .then(() => setIsCopied(true));
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={onSettle}>
        {TEXT.MARK_PAID}
      </Button>
      <Button variant="ghost" onClick={copy}>
        {isCopied ? TEXT.COPIED : TEXT.COPY_LINK}
      </Button>
      <Button
        variant="ghost"
        isBusy={page.voidInvoice.isBusy}
        onClick={() => page.voidInvoice.run(invoice.id)}
      >
        {TEXT.VOID}
      </Button>
    </div>
  );
}

function SettleModal({
  invoice,
  page,
  onClose,
}: {
  invoice: SubscriptionInvoice | null;
  page: Page;
  onClose: () => void;
}) {
  const [note, setNote] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!invoice) return;
    page.settle.run({ id: invoice.id, note: note.trim() }, () => {
      setNote('');
      onClose();
    });
  };
  return (
    <Modal title={TEXT.MARK_PAID} isOpen={invoice !== null} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <TextField
          label={TEXT.PAID_NOTE}
          required
          minLength={2}
          maxLength={300}
          value={note}
          onChange={event => setNote(event.target.value)}
        />
        <FormFooter
          label={TEXT.CONFIRM_PAID}
          isSaving={page.settle.isBusy}
          error={page.settle.error}
        />
      </form>
    </Modal>
  );
}

/** Invoices of one customer: issue, record a payment, void (29.03). */
export function CustomerInvoices({
  customer,
  page,
}: {
  customer: CustomerDetail;
  page: Page;
}) {
  const [planId, setPlanId] = useState(customer.subscription?.planId ?? '');
  const [period, setPeriod] = useState<BillingPeriod>('monthly');
  const [settling, setSettling] = useState<SubscriptionInvoice | null>(null);
  const issue = (event: FormEvent) => {
    event.preventDefault();
    if (planId) page.issue.run({ tenantId: customer.tenantId, planId, period });
  };
  return (
    <Panel title={TEXT.INVOICES}>
      <div className="flex flex-col gap-3">
        <form onSubmit={issue} className="flex flex-wrap items-end gap-2">
          <div className="w-48">
            <SelectField
              label={TEXT.PLAN}
              required
              placeholder={TEXT.CHOOSE_PLAN}
              options={page.plans.map(plan => ({
                value: plan.id,
                label: plan.name,
              }))}
              value={planId}
              onChange={event => setPlanId(event.target.value)}
            />
          </div>
          <div className="w-36">
            <SelectField
              label={TEXT.PERIOD}
              options={PERIODS.map(value => ({
                value,
                label: PERIOD_LABELS[value],
              }))}
              value={period}
              onChange={event => setPeriod(event.target.value as BillingPeriod)}
            />
          </div>
          <Button type="submit" variant="secondary" isBusy={page.issue.isBusy}>
            {TEXT.ISSUE}
          </Button>
        </form>
        <ErrorLine text={page.issue.error ?? page.voidInvoice.error} />
        {customer.invoices.length === 0 ? (
          <EmptyState text={TEXT.INVOICES_EMPTY} />
        ) : (
          <DataTable
            caption={TEXT.INVOICES}
            heads={[
              TEXT.NUMBER,
              TEXT.PLAN,
              TEXT.AMOUNT,
              TEXT.STATUS,
              TEXT.PERIOD,
              TEXT.DUE,
              TEXT.ACTIONS,
            ]}
            rows={customer.invoices.map(invoice => ({
              key: invoice.id,
              cells: [
                <span key="number" dir="ltr">
                  {invoice.number}
                </span>,
                invoice.planName,
                formatTomans(invoice.amount),
                <Chip
                  key="status"
                  label={INVOICE_STATUS_LABELS[invoice.status]}
                  tone={INVOICE_STATUS_TONES[invoice.status]}
                />,
                invoice.periodStart && invoice.periodEnd
                  ? TEXT.RANGE(
                      formatDate(invoice.periodStart),
                      formatDate(invoice.periodEnd)
                    )
                  : PERIOD_LABELS[invoice.period],
                formatDate(invoice.dueAt),
                <InvoiceActions
                  key="actions"
                  invoice={invoice}
                  page={page}
                  onSettle={() => setSettling(invoice)}
                />,
              ],
            }))}
          />
        )}
      </div>
      <SettleModal
        invoice={settling}
        page={page}
        onClose={() => setSettling(null)}
      />
    </Panel>
  );
}
