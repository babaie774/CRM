'use client';

import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';

import type { PaymentDirection, PaymentMethod } from '../hooks/types';
import { FormFooter } from '@/shared/components/base/FormFooter';
import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { todayInputDate } from '@/shared/utils/format';

import {
  DIRECTION_LABELS,
  INVOICES_TEXT,
  METHOD_LABELS,
  NEW_PAYMENT_TEXT as TEXT,
  PAYMENT_PATHS,
} from '../constants/invoices-text';
import { useNewPayment } from '../hooks/useNewPayment';
import { PaymentAllocations } from './PaymentAllocations';

const options = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

/** Records a receipt for several invoices, or a refund (18.07, 18.08). */
export function NewPaymentPage() {
  const router = useRouter();
  const form = useNewPayment();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    form.submit(() => router.push(PAYMENT_PATHS.list));
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <form
        onSubmit={submit}
        className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4"
      >
        <SearchSelect
          label={INVOICES_TEXT.CONTACT}
          options={form.contact.options}
          selected={form.contact.selected}
          emptyText={INVOICES_TEXT.CONTACT_EMPTY}
          onSearch={form.contact.setSearch}
          onSelect={form.contact.setSelected}
        />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
          <SelectField
            label={INVOICES_TEXT.DIRECTION}
            options={options(DIRECTION_LABELS)}
            value={form.direction}
            onChange={event =>
              form.setDirection(event.target.value as PaymentDirection)
            }
          />
          <TextField
            label={INVOICES_TEXT.AMOUNT}
            inputMode="numeric"
            dir="ltr"
            required
            value={form.amount}
            onChange={event => form.setAmount(event.target.value)}
          />
          <SelectField
            label={INVOICES_TEXT.METHOD}
            options={options(METHOD_LABELS)}
            value={form.method}
            onChange={event =>
              form.setMethod(event.target.value as PaymentMethod)
            }
          />
          <TextField
            label={INVOICES_TEXT.PAID_AT}
            type="date"
            required
            max={todayInputDate()}
            value={form.paidOn}
            onChange={event => form.setPaidOn(event.target.value)}
          />
          <TextField
            label={INVOICES_TEXT.REFERENCE}
            dir="ltr"
            maxLength={80}
            value={form.reference}
            onChange={event => form.setReference(event.target.value)}
          />
        </div>
        <TextAreaField
          label={form.isReceipt ? INVOICES_TEXT.PAYMENT_NOTE : TEXT.REASON}
          required={!form.isReceipt}
          maxLength={500}
          value={form.note}
          onChange={event => form.setNote(event.target.value)}
        />
        {form.isReceipt && form.contact.selected ? (
          <PaymentAllocations form={form} />
        ) : null}
        <FormFooter
          label={TEXT.SAVE}
          isSaving={form.isBusy}
          error={form.error}
        />
      </form>
    </div>
  );
}
