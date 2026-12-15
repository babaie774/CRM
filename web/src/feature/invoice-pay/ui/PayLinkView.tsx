'use client';

import { Button } from '@/shared/components/base/Button';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { INVOICE_PAY_TEXT as TEXT } from '../constants/invoice-pay-text';
import { usePayLink } from '../hooks/usePayLink';

import { PayLinkFacts } from './PayLinkFacts';

/** Pay an invoice or one installment from the SMS link, no login (18.16). */
export function PayLinkView({ token }: { token: string }) {
  const view = usePayLink(token);
  const link = view.link;
  const canPay = link?.status === 'open' && !link.isExpired;
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{TEXT.TITLE}</h1>
      {view.isLoading ? <LoadingRows /> : null}
      {view.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {link ? <PayLinkFacts link={link} /> : null}
      {link?.status === 'paid' ? (
        <p role="status" className="text-sm text-good">
          {TEXT.PAID}
        </p>
      ) : null}
      {link?.status === 'cancelled' ? (
        <p className="text-sm text-muted">{TEXT.CANCELLED}</p>
      ) : null}
      {link?.status === 'open' && link.isExpired ? (
        <p className="text-sm text-muted">{TEXT.EXPIRED}</p>
      ) : null}
      {canPay ? (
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
