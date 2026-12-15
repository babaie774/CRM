'use client';

import Link from 'next/link';

import { LoadingRows } from '@/shared/components/base/StateViews';

import {
  INVOICE_PAY_PATHS,
  INVOICE_PAY_TEXT as TEXT,
} from '../constants/invoice-pay-text';
import { usePayLinkResult } from '../hooks/usePayLinkResult';

import { PayLinkFacts } from './PayLinkFacts';

const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** Where the gateway sends the payer back. */
export function PayLinkResultView({ token }: { token: string }) {
  const result = usePayLinkResult(token);
  const link = result.link;
  const isPaid = link?.status === 'paid';
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{TEXT.TITLE}</h1>
      {result.isChecking ? (
        <>
          <p role="status" className="text-sm">
            {TEXT.CHECKING}
          </p>
          <LoadingRows />
        </>
      ) : null}
      {link ? <PayLinkFacts link={link} /> : null}
      {link ? (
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
      {!result.isChecking && !isPaid ? (
        <Link href={INVOICE_PAY_PATHS.link(token)} className={linkClass}>
          {TEXT.BACK}
        </Link>
      ) : null}
    </div>
  );
}
