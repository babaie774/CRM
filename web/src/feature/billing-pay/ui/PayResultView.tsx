'use client';

import Link from 'next/link';

import { LoadingRows } from '@/shared/components/base/StateViews';

import { PAY_PATHS, PAY_TEXT as TEXT } from '../constants/pay-text';
import { usePayResult } from '../hooks/usePayResult';

import { InvoiceFacts } from './InvoiceFacts';

const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** Where the gateway sends the payer back. */
export function PayResultView({ token }: { token: string }) {
  const result = usePayResult(token);
  const invoice = result.invoice;
  const isPaid = invoice?.status === 'paid';
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{TEXT.PAGE_TITLE}</h1>
      {result.isChecking ? (
        <>
          <p role="status" className="text-sm">
            {TEXT.CHECKING}
          </p>
          <LoadingRows />
        </>
      ) : null}
      {invoice ? <InvoiceFacts invoice={invoice} /> : null}
      {invoice ? (
        <p
          role={isPaid ? 'status' : 'alert'}
          className={`text-sm ${isPaid ? 'text-good' : 'text-danger'}`}
        >
          {isPaid ? TEXT.RESULT_OK : TEXT.RESULT_FAILED}
        </p>
      ) : null}
      {result.error ? (
        <p role="alert" className="text-sm text-danger">
          {result.error}
        </p>
      ) : null}
      {!result.isChecking ? (
        <Link
          href={isPaid ? PAY_PATHS.panel : PAY_PATHS.invoice(token)}
          className={linkClass}
        >
          {isPaid ? TEXT.TO_PANEL : TEXT.BACK}
        </Link>
      ) : null}
    </div>
  );
}
