import Link from 'next/link';

import { Chip } from '@/shared/components/base/Chip';
import { Panel } from '@/shared/components/base/Panel';
import { formatDate, formatTomans } from '@/shared/utils/format';

import {
  INVOICES_TEXT,
  STATUS_LABELS,
  STATUS_TONES,
} from '../constants/invoices-text';
import type { Invoice } from '../hooks/types';

function factsOf(invoice: Invoice): [string, string][] {
  const rows: [string, string][] = [
    [INVOICES_TEXT.ISSUE_DATE, formatDate(invoice.issueDate)],
    [INVOICES_TEXT.DUE_DATE, formatDate(invoice.dueDate)],
  ];
  if (invoice.validUntil) {
    rows.push([INVOICES_TEXT.VALID_UNTIL, formatDate(invoice.validUntil)]);
  }
  rows.push(
    [INVOICES_TEXT.SUBTOTAL, formatTomans(invoice.subtotal)],
    [INVOICES_TEXT.DISCOUNT_TOTAL, formatTomans(invoice.discountTotal)],
    [INVOICES_TEXT.TAX_TOTAL, formatTomans(invoice.taxTotal)],
    [INVOICES_TEXT.TOTAL, formatTomans(invoice.total)],
    [INVOICES_TEXT.PAID, formatTomans(invoice.paidTotal)],
    [INVOICES_TEXT.BALANCE, formatTomans(invoice.balance)]
  );
  if (invoice.serviceContactName) {
    rows.push([INVOICES_TEXT.SERVICE_CONTACT, invoice.serviceContactName]);
  }
  if (invoice.cancelReason) {
    rows.push([INVOICES_TEXT.CANCELLED_FOR, invoice.cancelReason]);
  }
  return rows;
}

/** Status, contact, dates and totals of one invoice or quote. */
export function InvoiceSummaryPanel({ invoice }: { invoice: Invoice }) {
  const facts = factsOf(invoice);
  return (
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
      {invoice.notes ? <p className="mt-3 text-sm">{invoice.notes}</p> : null}
    </Panel>
  );
}
