'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatTime } from '@/shared/utils/format';

import {
  CLINIC_PATHS,
  CLINIC_TEXT as TEXT,
  VISIT_SOURCE_LABELS,
  VISIT_STATUS_LABELS,
  VISIT_STATUS_TONES,
} from '../constants/clinic-text';
import type { Visit } from '../hooks/types';
import { useClinicQueue } from '../hooks/useClinicQueue';

import { CheckInForm } from './CheckInForm';
import { ErrorLine, linkClass, Note, tableShellClass } from './clinic-ui';

const STATUS_ORDER: Visit['status'][] = [
  'in_visit',
  'waiting',
  'checkout',
  'closed',
  'cancelled',
];

export function ClinicQueuePage() {
  const page = useClinicQueue();
  const { staff } = page;
  const rows = [...page.rows].sort(
    (a, b) =>
      STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
      a.checkedInAt.localeCompare(b.checkedInAt)
  );

  const action = (visit: Visit) => {
    if (visit.status === 'waiting' && visit.doctorUserId === staff.myUserId) {
      return (
        <Button
          variant="secondary"
          isBusy={page.step.isBusy}
          onClick={() => page.step.run({ id: visit.id, step: 'start' })}
        >
          {TEXT.START}
        </Button>
      );
    }
    if (visit.status === 'waiting') {
      return (
        <Button
          variant="ghost"
          isBusy={page.step.isBusy}
          onClick={() => page.step.run({ id: visit.id, step: 'cancel' })}
        >
          {TEXT.CANCEL}
        </Button>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.QUEUE_TITLE} />
      {staff.isReady && !staff.me ? <Note>{TEXT.NOT_MEMBER}</Note> : null}
      {staff.isReady && staff.services.length === 0 ? (
        <Note>{TEXT.NO_SERVICES}</Note>
      ) : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end gap-3">
            <TextField
              label={TEXT.DAY}
              type="date"
              value={page.day}
              onChange={event => page.setDay(event.target.value)}
            />
            {staff.isDoctor ? null : (
              <SelectField
                label={TEXT.DOCTOR}
                placeholder={TEXT.ALL_DOCTORS}
                options={staff.doctors}
                value={page.doctor}
                onChange={event => page.setDoctor(event.target.value)}
              />
            )}
          </div>
          <ErrorLine text={page.step.error} />
          <section className={tableShellClass}>
            {page.isLoading ? <LoadingRows /> : null}
            {page.hasError ? <ErrorNote text={TEXT.QUEUE_ERROR} /> : null}
            {!page.isLoading && rows.length === 0 ? (
              <EmptyState text={TEXT.QUEUE_EMPTY} />
            ) : null}
            {rows.length > 0 ? (
              <DataTable
                caption={TEXT.QUEUE_TITLE}
                heads={[
                  TEXT.PATIENT,
                  TEXT.SERVICE,
                  TEXT.DOCTOR,
                  TEXT.CHECKED_IN_AT,
                  TEXT.STATUS,
                  TEXT.ACTIONS,
                ]}
                rows={rows.map(visit => ({
                  key: visit.id,
                  cells: [
                    <span key="who" className="flex flex-col">
                      <Link
                        href={CLINIC_PATHS.visitOf(visit.id)}
                        className={linkClass}
                      >
                        {visit.contactName ?? TEXT.NO_VALUE}
                      </Link>
                      <span className="text-xs text-muted">
                        {VISIT_SOURCE_LABELS[visit.source]}
                        {visit.frontNote
                          ? `${COMMON_TEXT.LIST_SEPARATOR}${visit.frontNote}`
                          : ''}
                      </span>
                    </span>,
                    visit.serviceName ?? TEXT.NO_VALUE,
                    visit.doctorName ?? TEXT.NO_VALUE,
                    formatTime(visit.checkedInAt),
                    <Chip
                      key="status"
                      label={VISIT_STATUS_LABELS[visit.status]}
                      tone={VISIT_STATUS_TONES[visit.status]}
                    />,
                    action(visit),
                  ],
                }))}
              />
            ) : null}
          </section>
        </div>
        {staff.isDoctor ? null : (
          <Panel title={TEXT.CHECK_IN}>
            <CheckInForm
              doctors={staff.doctors}
              services={staff.serviceOptions}
              label={TEXT.CHECK_IN_SAVE}
              isSaving={page.checkIn.isBusy}
              error={page.checkIn.error}
              onSubmit={(values, reset) => page.checkIn.run(values, reset)}
            />
          </Panel>
        )}
      </div>
    </div>
  );
}
