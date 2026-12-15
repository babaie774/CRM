'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { CLINIC_PATHS, CLINIC_TEXT as TEXT } from '../constants/clinic-text';
import type { Visit } from '../hooks/types';
import { useFrontDesk } from '../hooks/useFrontDesk';

import { ErrorLine, linkClass, money } from './clinic-ui';
import { NextBookingForm } from './NextBookingForm';
import { ReferralAcceptForm } from './ReferralAcceptForm';

function PatientLink({ id, name }: { id: string; name: string | null }) {
  return (
    <Link
      href={CLINIC_PATHS.patientOf(id)}
      className={`${linkClass} font-bold`}
    >
      {name ?? TEXT.NO_VALUE}
    </Link>
  );
}

/** Reception's handoffs: money, the next booking and referrals (28.07, 28.10). */
export function FrontDeskPage() {
  const page = useFrontDesk();
  const { step } = page;

  const checkoutRow = (visit: Visit) => (
    <li key={visit.id} className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col">
          <PatientLink id={visit.contactId} name={visit.contactName} />
          <span className="text-xs text-muted">
            {visit.serviceName ?? TEXT.NO_VALUE}
            {COMMON_TEXT.LIST_SEPARATOR}
            {visit.doctorName}
          </span>
        </div>
        <span className="text-sm">
          {TEXT.AMOUNT_DUE}: <strong>{money(visit.amountDue)}</strong>
        </span>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        {visit.amountDue > 0 ? (
          <>
            <Button
              variant="secondary"
              isBusy={step.isBusy}
              disabled={Boolean(visit.invoiceId)}
              onClick={() => step.run({ id: visit.id, step: 'invoice' })}
            >
              {TEXT.INVOICE}
            </Button>
            <Button
              variant="secondary"
              isBusy={step.isBusy}
              onClick={() => step.run({ id: visit.id, step: 'wallet' })}
            >
              {TEXT.PAY_WALLET}
            </Button>
          </>
        ) : null}
        {visit.needsNextBooking && !visit.nextBookingId ? (
          <NextBookingForm
            nextInDays={visit.nextInDays}
            isBusy={page.nextBooking.isBusy}
            onSubmit={startsAt =>
              page.nextBooking.run({ id: visit.id, startsAt })
            }
          />
        ) : null}
        <Button
          variant="ghost"
          isBusy={step.isBusy}
          onClick={() => step.run({ id: visit.id, step: 'close' })}
        >
          {TEXT.CLOSE}
        </Button>
      </div>
    </li>
  );

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.FRONT_DESK_TITLE} />
      <ErrorLine
        text={
          step.error ??
          page.nextBooking.error ??
          page.accept.error ??
          page.cancelReferral.error
        }
      />
      <Panel title={TEXT.CHECKOUT_PANEL}>
        {page.isCheckoutLoading ? <LoadingRows /> : null}
        {page.hasCheckoutError ? <ErrorNote text={TEXT.QUEUE_ERROR} /> : null}
        {!page.isCheckoutLoading && page.checkout.length === 0 ? (
          <EmptyState text={TEXT.CHECKOUT_EMPTY} />
        ) : null}
        <ul className="divide-y divide-line">
          {page.checkout.map(checkoutRow)}
        </ul>
      </Panel>
      <Panel title={TEXT.REFERRALS_PANEL}>
        {page.isReferralsLoading ? <LoadingRows /> : null}
        {!page.isReferralsLoading && page.referrals.length === 0 ? (
          <EmptyState text={TEXT.REFERRALS_EMPTY} />
        ) : null}
        <ul className="divide-y divide-line">
          {page.referrals.map(referral => (
            <li key={referral.id} className="flex flex-col gap-3 py-4">
              <div className="flex flex-col gap-1">
                <PatientLink
                  id={referral.contactId}
                  name={referral.contactName}
                />
                <span className="text-sm">
                  {TEXT.FROM} {referral.fromName ?? TEXT.NO_VALUE} {TEXT.TO}{' '}
                  {referral.toName ?? referral.toDepartment ?? TEXT.NO_VALUE}
                  {COMMON_TEXT.LIST_SEPARATOR}
                  {formatDateTime(referral.createdAt)}
                </span>
                <span className="text-sm text-muted">{referral.reason}</span>
              </div>
              <ReferralAcceptForm
                referral={referral}
                doctors={page.staff.doctors}
                services={page.staff.serviceOptions}
                isBusy={page.accept.isBusy || page.cancelReferral.isBusy}
                onAccept={input =>
                  page.accept.run({ id: referral.id, ...input })
                }
                onCancel={() => page.cancelReferral.run(referral.id)}
              />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
