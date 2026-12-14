import Link from 'next/link';

import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import {
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_TONES,
  PERIOD_LABELS,
} from '@/shared/constants/subscription-labels';
import { formatDate, formatTomans } from '@/shared/utils/format';

import {
  PAY_PATH,
  SUBSCRIPTION_TEXT as TEXT,
} from '../constants/subscription-text';
import type { SubscriptionInvoice } from '../hooks/types';

import { linkClass } from './subscription-ui';

const coverText = (invoice: SubscriptionInvoice): string =>
  invoice.periodStart && invoice.periodEnd
    ? TEXT.RANGE(formatDate(invoice.periodStart), formatDate(invoice.periodEnd))
    : PERIOD_LABELS[invoice.period];

function InvoiceAction({
  invoice,
  canPay,
}: {
  invoice: SubscriptionInvoice;
  canPay: boolean;
}) {
  if (invoice.status === 'open' && canPay) {
    return (
      <Link href={PAY_PATH(invoice.payToken)} className={linkClass}>
        {TEXT.PAY}
      </Link>
    );
  }
  return invoice.gatewayRef ? (
    <span dir="auto">{TEXT.PAID_REF(invoice.gatewayRef)}</span>
  ) : (
    TEXT.NO_VALUE
  );
}

export function SubscriptionInvoices({
  invoices,
  canPay,
}: {
  invoices: SubscriptionInvoice[];
  canPay: boolean;
}) {
  return (
    <Panel title={TEXT.INVOICES}>
      {invoices.length === 0 ? (
        <EmptyState text={TEXT.INVOICES_EMPTY} />
      ) : (
        <DataTable
          caption={TEXT.INVOICES}
          heads={[
            TEXT.NUMBER,
            TEXT.PLAN,
            TEXT.AMOUNT,
            TEXT.STATUS,
            TEXT.COVERS,
            TEXT.DUE,
            TEXT.ACTIONS,
          ]}
          rows={invoices.map(invoice => ({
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
              coverText(invoice),
              formatDate(invoice.dueAt),
              <InvoiceAction key="action" invoice={invoice} canPay={canPay} />,
            ],
          }))}
        />
      )}
    </Panel>
  );
}
