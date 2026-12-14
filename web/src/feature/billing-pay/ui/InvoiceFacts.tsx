import { PERIOD_LABELS } from '@/shared/constants/subscription-labels';
import { formatTomans } from '@/shared/utils/format';

import { PAY_TEXT as TEXT } from '../constants/pay-text';
import type { PublicInvoice } from '../hooks/types';

export function InvoiceFacts({ invoice }: { invoice: PublicInvoice }) {
  const facts: [string, string][] = [
    [TEXT.BUSINESS, invoice.businessName],
    [TEXT.NUMBER, invoice.number],
    [TEXT.PLAN, invoice.planName],
    [TEXT.PERIOD, PERIOD_LABELS[invoice.period]],
    [TEXT.AMOUNT, formatTomans(invoice.amount)],
  ];
  if (invoice.gatewayRef) facts.push([TEXT.REF, invoice.gatewayRef]);
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      {facts.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted">{label}</dt>
          <dd dir="auto">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
