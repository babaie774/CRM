import {
  formatDateTime,
  formatNumber,
  formatTomans,
} from '@/shared/utils/format';

import { INVOICE_PAY_TEXT as TEXT } from '../constants/invoice-pay-text';
import type { PublicPayLink } from '../hooks/types';

export function PayLinkFacts({ link }: { link: PublicPayLink }) {
  const facts: [string, string][] = [
    [TEXT.BUSINESS, link.businessName],
    [TEXT.NUMBER, formatNumber(link.invoiceNumber)],
    [TEXT.KIND, link.isInstallment ? TEXT.KIND_INSTALLMENT : TEXT.KIND_BALANCE],
    [TEXT.AMOUNT, formatTomans(link.amount)],
  ];
  if (link.status === 'open') {
    facts.push([TEXT.EXPIRES, formatDateTime(link.expiresAt)]);
  }
  if (link.refId) facts.push([TEXT.REF, link.refId]);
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
