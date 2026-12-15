'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  CLINIC_PATHS,
  CLINIC_TEXT as TEXT,
  VISIT_SOURCE_LABELS,
  VISIT_STATUS_LABELS,
  VISIT_STATUS_TONES,
} from '../constants/clinic-text';
import type { Visit } from '../hooks/types';
import { useVisitPage } from '../hooks/useVisitPage';

import { ErrorLine, Facts, linkClass, money, Note } from './clinic-ui';
import { FinishVisitForm } from './FinishVisitForm';
import { RecordForm } from './RecordForm';
import { ReferralForm } from './ReferralForm';

const WRITABLE: Visit['status'][] = ['in_visit', 'checkout', 'closed'];

export function VisitPage({
  id,
  main,
  aside,
}: {
  id: string;
  /** Panels of the clinic's sister add-ons, under the record. */
  main?: ReactNode;
  aside?: ReactNode;
}) {
  const page = useVisitPage(id);
  const { visit, staff } = page;
  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !visit) return <ErrorNote text={TEXT.VISIT_ERROR} />;
  const canWrite = page.isMine && WRITABLE.includes(visit.status);
  const canStart = page.isMine && visit.status === 'waiting';

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={`${TEXT.VISIT_TITLE}: ${visit.contactName ?? TEXT.NO_VALUE}`}
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-4">
          {canStart ? (
            <Panel title={TEXT.START}>
              <div className="flex flex-col gap-3">
                <Note>{TEXT.START_FIRST}</Note>
                <ErrorLine text={page.step.error} />
                <div>
                  <Button
                    isBusy={page.step.isBusy}
                    onClick={() => page.step.run({ id, step: 'start' })}
                  >
                    {TEXT.START}
                  </Button>
                </div>
              </div>
            </Panel>
          ) : null}
          {page.isOpen && page.isMine ? (
            <Panel title={TEXT.FINISH}>
              <FinishVisitForm
                followUpDays={page.service?.followUpDays ?? null}
                isSaving={page.finish.isBusy}
                error={page.finish.error}
                onSubmit={input => page.finish.run({ id, ...input })}
              />
            </Panel>
          ) : null}
          <Panel title={TEXT.RECORD}>
            {staff.canSeeClinical ? null : <Note>{TEXT.RECORD_HIDDEN}</Note>}
            {page.isRecordLoading ? <LoadingRows /> : null}
            {staff.canSeeClinical && !page.isRecordLoading ? (
              <div className="flex flex-col gap-3">
                {canWrite || canStart ? null : (
                  <Note>{TEXT.RECORD_READ_ONLY}</Note>
                )}
                <RecordForm
                  key={page.record?.updatedAt ?? 'new'}
                  record={page.record}
                  fields={page.service?.formFields ?? []}
                  isConfidentialDefault={page.isConfidentialDefault}
                  isReadOnly={!canWrite}
                  isSaving={page.saveRecord.isBusy}
                  error={page.saveRecord.error}
                  onSubmit={input => page.saveRecord.run({ id, ...input })}
                />
              </div>
            ) : null}
          </Panel>
          {page.isOpen ? (
            <Panel title={TEXT.REFER}>
              <ReferralForm
                doctors={staff.doctors.filter(
                  doctor => doctor.value !== visit.doctorUserId
                )}
                departments={staff.departments}
                services={staff.serviceOptions}
                isSaving={page.refer.isBusy}
                error={page.refer.error}
                onSubmit={(input, reset) =>
                  page.refer.run({ id, ...input }, reset)
                }
              />
            </Panel>
          ) : null}
          {main}
        </div>
        <div className="flex flex-col gap-4">
          <Panel title={TEXT.VISIT_TITLE}>
            <Facts
              items={[
                [
                  TEXT.PATIENT,
                  <Link
                    key="patient"
                    href={CLINIC_PATHS.patientOf(visit.contactId)}
                    className={linkClass}
                  >
                    {visit.contactName ?? TEXT.NO_VALUE}
                  </Link>,
                ],
                [
                  TEXT.STATUS,
                  <Chip
                    key="status"
                    label={VISIT_STATUS_LABELS[visit.status]}
                    tone={VISIT_STATUS_TONES[visit.status]}
                  />,
                ],
                [TEXT.SOURCE, VISIT_SOURCE_LABELS[visit.source]],
                [TEXT.DOCTOR, visit.doctorName ?? TEXT.NO_VALUE],
                [TEXT.SERVICE, visit.serviceName ?? TEXT.NO_VALUE],
                [TEXT.CHECKED_IN_AT, formatDateTime(visit.checkedInAt)],
                [TEXT.AMOUNT_DUE, money(visit.amountDue)],
                [TEXT.NOTE, visit.frontNote ?? TEXT.NO_VALUE],
              ]}
            />
          </Panel>
          {aside}
        </div>
      </div>
    </div>
  );
}
