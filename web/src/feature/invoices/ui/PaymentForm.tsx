'use client';

import { useState, type FormEvent } from 'react';

import type { PaymentMethod } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { rialsToTomans } from '@/shared/utils/format';

import { INVOICES_TEXT, METHOD_LABELS } from '../constants/invoices-text';

const METHOD_OPTIONS = Object.entries(METHOD_LABELS).map(([value, label]) => ({
  value,
  label,
}));

interface PaymentFormProps {
  balanceRials: number;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: { tomans: number; method: PaymentMethod }) => void;
}

export function PaymentForm({
  balanceRials,
  isSaving,
  error,
  onSubmit,
}: PaymentFormProps) {
  const [amount, setAmount] = useState(String(rialsToTomans(balanceRials)));
  const [method, setMethod] = useState<PaymentMethod>('card');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({ tomans: Number(amount.replace(/[^\d]/g, '')) || 0, method });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={INVOICES_TEXT.AMOUNT}
        inputMode="numeric"
        dir="ltr"
        value={amount}
        onChange={event => setAmount(event.target.value)}
        required
      />
      <SelectField
        label={INVOICES_TEXT.METHOD}
        options={METHOD_OPTIONS}
        value={method}
        onChange={event => setMethod(event.target.value as PaymentMethod)}
      />
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={isSaving}>
          {INVOICES_TEXT.PAY}
        </Button>
      </div>
    </form>
  );
}
