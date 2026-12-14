'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextAreaField } from '@/shared/components/base/Field';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { formatDateTime } from '@/shared/utils/format';

import {
  PORTAL_JOB_STATUS,
  PORTAL_SERVICES_TEXT as TEXT,
} from '../constants/portal-services-text';
import type { PortalServiceJob } from '../hooks/types';

import { RecordThreadToggle } from '@/shared/components/record-thread/RecordThreadToggle';

/** One service; when it is done, the customer confirms or disputes it (25.17). */
export function PortalJobCard({
  job,
  answer,
}: {
  job: PortalServiceJob;
  answer: MutationState<
    { id: string; isConfirmed: boolean; note?: string },
    PortalServiceJob
  >;
}) {
  const [note, setNote] = useState('');
  const run = (isConfirmed: boolean) =>
    answer.run({ id: job.id, isConfirmed, note: note.trim() || undefined });

  return (
    <section
      aria-label={job.title}
      className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4"
    >
      <h3 className="font-bold">{job.title}</h3>
      <p className="text-sm text-muted">
        {PORTAL_JOB_STATUS[job.status]} ·{' '}
        {TEXT.PROGRESS(job.stepsDone, job.steps.length)}
      </p>
      <ol className="list-inside list-decimal text-sm">
        {job.steps.map((step, index) => (
          <li key={index}>{step}</li>
        ))}
      </ol>
      {job.canAnswer ? (
        <div className="flex flex-col gap-2 rounded-md bg-warn-soft p-3">
          <p className="font-bold">{TEXT.CONFIRM_TITLE}</p>
          <TextAreaField
            label={TEXT.NOTE}
            rows={2}
            value={note}
            onChange={event => setNote(event.target.value)}
          />
          {answer.error ? (
            <p role="alert" className="text-sm text-danger">
              {answer.error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button isBusy={answer.isBusy} onClick={() => run(true)}>
              {TEXT.CONFIRM}
            </Button>
            <Button variant="secondary" onClick={() => run(false)}>
              {TEXT.DISPUTE}
            </Button>
          </div>
        </div>
      ) : null}
      {job.answeredAt ? (
        <p className="text-sm">
          {TEXT.YOUR_ANSWER}: {PORTAL_JOB_STATUS[job.status]} ·{' '}
          {formatDateTime(job.answeredAt)}
          {job.customerNote ? ` · ${job.customerNote}` : ''}
        </p>
      ) : null}
      <RecordThreadToggle
        side="portal"
        relatedType="service_job"
        relatedId={job.id}
      />
    </section>
  );
}
