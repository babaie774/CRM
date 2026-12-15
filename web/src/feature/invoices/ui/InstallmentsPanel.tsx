'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { formatDate, formatTomans } from '@/shared/utils/format';

import { INVOICES_TEXT as TEXT } from '../constants/invoices-text';
import type { InvoiceInstallment } from '../hooks/types';

const MAX_COUNT = 60;
const MAX_INTERVAL = 12;

interface InstallmentsPanelProps {
  invoiceId: string;
  canPlan: boolean;
  installments: InvoiceInstallment[];
  plan: MutationState<
    {
      id: string;
      count: number;
      firstDueDate: string;
      intervalMonths?: number;
    },
    InvoiceInstallment[]
  >;
}

/** The payment plan of an issued invoice, and a form to split it (18.09). */
export function InstallmentsPanel(props: InstallmentsPanelProps) {
  const [count, setCount] = useState('3');
  const [firstDueDate, setFirstDueDate] = useState('');
  const [interval, setInterval] = useState('1');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.plan.run({
      id: props.invoiceId,
      count: Number(count),
      firstDueDate,
      intervalMonths: Number(interval) || 1,
    });
  };

  return (
    <Panel title={TEXT.INSTALLMENTS}>
      <div className="flex flex-col gap-4">
        {props.installments.length === 0 ? (
          <p className="text-sm text-muted">{TEXT.INSTALLMENTS_EMPTY}</p>
        ) : (
          <ol className="flex flex-col divide-y divide-line text-sm">
            {props.installments.map(row => (
              <li
                key={row.id}
                className="flex flex-wrap items-center gap-3 py-2"
              >
                <span className="w-28">{formatDate(row.dueDate)}</span>
                <span className="font-bold">{formatTomans(row.amount)}</span>
                <span className="text-muted">
                  {TEXT.INSTALLMENT_PAID}: {formatTomans(row.paidAmount)}
                </span>
                {row.isPaid ? (
                  <Chip label={TEXT.INSTALLMENT_PAID} tone="good" />
                ) : null}
                {row.isOverdue ? (
                  <Chip label={TEXT.OVERDUE} tone="bad" />
                ) : null}
              </li>
            ))}
          </ol>
        )}
        {props.canPlan ? (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <p className="text-xs text-muted">{TEXT.INSTALLMENT_PLAN_HINT}</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <TextField
                label={TEXT.INSTALLMENT_COUNT}
                type="number"
                min={1}
                max={MAX_COUNT}
                value={count}
                required
                dir="ltr"
                onChange={event => setCount(event.target.value)}
              />
              <TextField
                label={TEXT.INSTALLMENT_FIRST}
                type="date"
                value={firstDueDate}
                required
                onChange={event => setFirstDueDate(event.target.value)}
              />
              <TextField
                label={TEXT.INSTALLMENT_INTERVAL}
                type="number"
                min={1}
                max={MAX_INTERVAL}
                value={interval}
                dir="ltr"
                onChange={event => setInterval(event.target.value)}
              />
            </div>
            {props.plan.error ? (
              <p role="alert" className="text-sm text-danger">
                {props.plan.error}
              </p>
            ) : null}
            <div className="flex justify-end">
              <Button type="submit" isBusy={props.plan.isBusy}>
                {TEXT.INSTALLMENT_PLAN}
              </Button>
            </div>
          </form>
        ) : null}
      </div>
    </Panel>
  );
}
