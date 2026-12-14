'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { PAY_PATHS, PAY_TEXT as TEXT } from '../constants/pay-text';
import { usePayInvoice } from '../hooks/usePayInvoice';

import { InvoiceFacts } from './InvoiceFacts';

const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** Pay a subscription invoice from the SMS link, no login (29.03). */
export function PayInvoiceView({ token }: { token: string }) {
  const view = usePayInvoice(token);
  const invoice = view.invoice;
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{TEXT.TITLE}</h1>
      {view.isLoading ? <LoadingRows /> : null}
      {view.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {invoice ? <InvoiceFacts invoice={invoice} /> : null}
      {invoice?.status === 'paid' ? (
        <>
          <p role="status" className="text-sm text-good">
            {TEXT.PAID}
          </p>
          <Link href={PAY_PATHS.panel} className={linkClass}>
            {TEXT.TO_PANEL}
          </Link>
        </>
      ) : null}
      {invoice?.status === 'void' ? (
        <p className="text-sm text-muted">{TEXT.VOID}</p>
      ) : null}
      {invoice?.status === 'open' && !invoice.isOnlinePaymentReady ? (
        <p className="text-sm text-muted">{TEXT.OFFLINE}</p>
      ) : null}
      {invoice?.status === 'open' && invoice.isOnlinePaymentReady ? (
        <div>
          <Button isBusy={view.isStarting} onClick={view.pay}>
            {TEXT.PAY}
          </Button>
        </div>
      ) : null}
      {view.startError ? (
        <p role="alert" className="text-sm text-danger">
          {view.startError}
        </p>
      ) : null}
    </div>
  );
}
