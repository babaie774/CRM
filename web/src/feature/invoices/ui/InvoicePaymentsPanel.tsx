'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Panel } from '@/shared/components/base/Panel';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { formatDate, formatTomans } from '@/shared/utils/format';

import {
  INVOICES_TEXT as TEXT,
  METHOD_LABELS,
} from '../constants/invoices-text';
import type { InvoicePayment } from '../hooks/types';

interface InvoicePaymentsPanelProps {
  payments: InvoicePayment[];
  canDelete: boolean;
  remove: MutationState<string, null>;
}

/** What was received against this invoice; managers can delete a wrong one. */
export function InvoicePaymentsPanel(props: InvoicePaymentsPanelProps) {
  const [deleting, setDeleting] = useState<string | null>(null);
  return (
    <Panel title={TEXT.PAYMENTS}>
      {props.payments.length === 0 ? (
        <p className="text-sm text-muted">{TEXT.PAYMENTS_EMPTY}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line text-sm">
          {props.payments.map(row => (
            <li
              key={row.allocationId}
              className="flex flex-wrap items-center justify-between gap-3 py-2"
            >
              <span className="flex flex-wrap items-center gap-3">
                <span className="font-bold">{formatTomans(row.amount)}</span>
                <span>{formatDate(row.paymentPaidAt)}</span>
                {row.paymentMethod ? (
                  <span className="text-muted">
                    {METHOD_LABELS[row.paymentMethod]}
                  </span>
                ) : null}
                {row.paymentReference ? (
                  <span dir="ltr" className="text-muted">
                    {row.paymentReference}
                  </span>
                ) : null}
              </span>
              {props.canDelete ? (
                <Button
                  variant="ghost"
                  onClick={() => setDeleting(row.paymentId)}
                >
                  {TEXT.PAYMENT_DELETE}
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      <ConfirmModal
        title={TEXT.PAYMENT_DELETE}
        message={TEXT.PAYMENT_DELETE_CONFIRM}
        confirmLabel={TEXT.PAYMENT_DELETE}
        isOpen={deleting !== null}
        isBusy={props.remove.isBusy}
        error={props.remove.error}
        onConfirm={() =>
          deleting && props.remove.run(deleting, () => setDeleting(null))
        }
        onClose={() => setDeleting(null)}
      />
    </Panel>
  );
}
