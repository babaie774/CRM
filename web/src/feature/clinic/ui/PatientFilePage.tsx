'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_TONES,
  CLINIC_PATHS,
  CLINIC_TEXT as TEXT,
  REFERRAL_STATUS_LABELS,
  VISIT_STATUS_LABELS,
  VISIT_STATUS_TONES,
} from '../constants/clinic-text';
import { usePatientFile } from '../hooks/usePatientFile';

import { linkClass, Note } from './clinic-ui';
import { ConsentsPanel } from './ConsentsPanel';
import { WalletPanel } from './WalletPanel';

/** The 360 view: visits, bookings, records, consents, referrals, wallet (28.03). */
export function PatientFilePage({
  contactId,
  aside,
}: {
  contactId: string;
  /** Panels of the clinic's sister add-ons (insurance, prescriptions). */
  aside?: ReactNode;
}) {
  const page = usePatientFile(contactId);
  const { file, staff } = page;
  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !file) return <ErrorNote text={TEXT.PATIENT_ERROR} />;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={`${TEXT.PATIENT_TITLE}: ${file.contactName ?? TEXT.NO_VALUE}`}
        actions={
          <Link href={`/contacts/${contactId}`} className={linkClass}>
            {TEXT.CONTACT_PAGE}
          </Link>
        }
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-4">
          <Panel title={TEXT.VISITS}>
            {file.visits.length === 0 ? (
              <EmptyState text={TEXT.VISITS_EMPTY} />
            ) : (
              <DataTable
                caption={TEXT.VISITS}
                heads={[TEXT.WHEN, TEXT.SERVICE, TEXT.DOCTOR, TEXT.STATUS]}
                rows={file.visits.map(visit => ({
                  key: visit.id,
                  cells: [
                    <Link
                      key="when"
                      href={CLINIC_PATHS.visitOf(visit.id)}
                      className={linkClass}
                    >
                      {formatDateTime(visit.checkedInAt)}
                    </Link>,
                    visit.serviceName ?? TEXT.NO_VALUE,
                    visit.doctorName ?? TEXT.NO_VALUE,
                    <Chip
                      key="status"
                      label={VISIT_STATUS_LABELS[visit.status]}
                      tone={VISIT_STATUS_TONES[visit.status]}
                    />,
                  ],
                }))}
              />
            )}
          </Panel>
          <Panel title={TEXT.RECORDS}>
            {file.canSeeClinical ? null : <Note>{TEXT.RECORD_HIDDEN}</Note>}
            {file.canSeeClinical && file.records.length === 0 ? (
              <EmptyState text={TEXT.RECORDS_EMPTY} />
            ) : null}
            <ul className="divide-y divide-line text-sm">
              {file.records.map(record => (
                <li key={record.visitId} className="flex flex-col gap-1 py-2">
                  <span className="text-xs text-muted">
                    {formatDateTime(record.updatedAt)}
                    {COMMON_TEXT.LIST_SEPARATOR}
                    {record.doctorName}
                    {record.isConfidential
                      ? `${COMMON_TEXT.LIST_SEPARATOR}${TEXT.CONFIDENTIAL}`
                      : ''}
                  </span>
                  {record.findings ? <p>{record.findings}</p> : null}
                  {record.followUp ? (
                    <p className="text-muted">
                      {TEXT.FOLLOW_UP}: {record.followUp}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title={TEXT.BOOKINGS}>
            {file.bookings.length === 0 ? (
              <EmptyState text={TEXT.BOOKINGS_EMPTY} />
            ) : (
              <ul className="divide-y divide-line text-sm">
                {file.bookings.map(booking => (
                  <li
                    key={booking.id}
                    className="flex items-center justify-between gap-2 py-2"
                  >
                    <span>
                      {formatDateTime(booking.startsAt)}
                      {COMMON_TEXT.LIST_SEPARATOR}
                      {booking.serviceName}
                    </span>
                    <Chip
                      label={BOOKING_STATUS_LABELS[booking.status]}
                      tone={BOOKING_STATUS_TONES[booking.status]}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          {file.referrals.length > 0 ? (
            <Panel title={TEXT.REFERRALS}>
              <ul className="divide-y divide-line text-sm">
                {file.referrals.map(referral => (
                  <li key={referral.id} className="flex flex-col py-2">
                    <span>
                      {referral.fromName} {TEXT.TO}{' '}
                      {referral.toName ?? referral.toDepartment}
                      {COMMON_TEXT.LIST_SEPARATOR}
                      {REFERRAL_STATUS_LABELS[referral.status]}
                    </span>
                    <span className="text-xs text-muted">
                      {referral.reason}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
          {staff.isManager ? (
            <Panel title={TEXT.ACCESS_LOG}>
              {page.accessLog.length === 0 ? (
                <EmptyState text={TEXT.ACCESS_EMPTY} />
              ) : (
                <ul className="divide-y divide-line text-sm">
                  {page.accessLog.map(row => (
                    <li
                      key={`${row.at}-${row.targetId}`}
                      className="flex justify-between gap-2 py-2"
                    >
                      <span>{row.userName ?? TEXT.NO_VALUE}</span>
                      <span className="text-muted">
                        {formatDateTime(row.at)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          ) : null}
        </div>
        <div className="flex flex-col gap-4">
          <WalletPanel
            contactId={contactId}
            wallet={page.wallet}
            isManager={staff.isManager}
            entry={page.walletEntry}
          />
          <ConsentsPanel
            contactId={contactId}
            consents={file.consents}
            services={staff.services}
            add={page.addConsent}
          />
          {aside}
        </div>
      </div>
    </div>
  );
}
