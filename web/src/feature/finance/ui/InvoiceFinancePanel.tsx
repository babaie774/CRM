'use client';

import Link from 'next/link';

import { FINANCE_PATHS, FINANCE_TEXT as TEXT } from '../constants/finance-text';
import { useInvoiceFinance } from '../hooks/useInvoiceFinance';

import { linkClass } from './finance-ui';
import { PayLinksPanel } from './PayLinksPanel';
import { TaxPanel } from './TaxPanel';

/** The finance side of an invoice page: print, pay links, tax filing. */
export function InvoiceFinancePanel({ invoiceId }: { invoiceId: string }) {
  const finance = useInvoiceFinance(invoiceId);
  if (!finance.isInvoice) return null;
  return (
    <div className="flex flex-col gap-4">
      <Link href={FINANCE_PATHS.print(invoiceId)} className={linkClass}>
        {TEXT.PRINT}
      </Link>
      {finance.isManager ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <PayLinksPanel invoiceId={invoiceId} finance={finance} />
          <TaxPanel invoiceId={invoiceId} finance={finance} />
        </div>
      ) : null}
    </div>
  );
}
