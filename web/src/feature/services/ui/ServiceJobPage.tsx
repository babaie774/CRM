'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { RecordThreadPanel } from '@/shared/components/record-thread/RecordThreadPanel';
import { formatDateTime } from '@/shared/utils/format';

import {
  JOB_STATUS_LABELS,
  JOB_STATUS_TONES,
  SERVICE_PATHS,
  SERVICES_TEXT as TEXT,
} from '../constants/services-text';
import { useServiceJob } from '../hooks/useServiceJobs';
import type { ServiceJob } from '../hooks/types';

import { ErrorLine, linkClass } from './services-ui';

type JobState = ReturnType<typeof useServiceJob>;

/** One service: its steps, the customer's answer and the talk under it. */
export function ServiceJobPage({ id }: { id: string }) {
  const page = useServiceJob(id);
  const job = page.job;
  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !job) return <ErrorNote text={TEXT.LOAD_ERROR} />;
  const isOpen = job.status === 'open';

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={job.title}
        actions={
          job.canEdit && isOpen ? (
            <div className="flex gap-2">
              <Button
                isBusy={page.action.isBusy}
                disabled={job.stepsDone < job.steps.length}
                onClick={() => page.action.run({ id, action: 'finish' })}
              >
                {TEXT.FINISH}
              </Button>
              <Button
                variant="secondary"
                onClick={() => page.action.run({ id, action: 'cancel' })}
              >
                {TEXT.CANCEL_JOB}
              </Button>
            </div>
          ) : null
        }
      />
      <ErrorLine text={page.action.error} />
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Chip
          label={JOB_STATUS_LABELS[job.status]}
          tone={JOB_STATUS_TONES[job.status]}
        />
        <Link href={SERVICE_PATHS.contact(job.contactId)} className={linkClass}>
          {TEXT.CONTACT}: {job.contactName ?? ''}
        </Link>
        <span>
          {TEXT.OWNER}: {job.ownerName ?? ''}
        </span>
        {job.dueAt ? (
          <span>
            {TEXT.DUE}: {formatDateTime(job.dueAt)}
          </span>
        ) : null}
        <span>{TEXT.PROGRESS(job.stepsDone, job.steps.length)}</span>
      </div>
      {job.answeredAt || job.status === 'done' ? (
        <CustomerAnswer job={job} />
      ) : null}
      <Panel title={TEXT.STEPS}>
        <ol className="flex flex-col divide-y divide-line">
          {job.steps.map(step => (
            <StepRow
              key={step.index}
              job={job}
              step={step}
              page={page}
              isOpen={isOpen}
            />
          ))}
        </ol>
        <ErrorLine text={page.step.error} />
      </Panel>
      <RecordThreadPanel thread={page.thread} />
    </div>
  );
}

function CustomerAnswer({ job }: { job: ServiceJob }) {
  return (
    <Panel title={TEXT.CUSTOMER_ANSWER}>
      {job.answeredAt ? (
        <p className="text-sm">
          {JOB_STATUS_LABELS[job.status]} · {formatDateTime(job.answeredAt)}
          {job.customerNote ? ` · ${job.customerNote}` : ''}
        </p>
      ) : (
        <p className="text-sm text-muted">{TEXT.WAITING}</p>
      )}
    </Panel>
  );
}

function StepRow({
  job,
  step,
  page,
  isOpen,
}: {
  job: ServiceJob;
  step: ServiceJob['steps'][number];
  page: JobState;
  isOpen: boolean;
}) {
  const [result, setResult] = useState('');
  const canTick = isOpen && (job.canEdit || step.assigneeUserId === page.myId);
  const tick = (isDone: boolean) =>
    page.step.run({
      id: job.id,
      index: step.index,
      isDone,
      result: result.trim() || undefined,
    });

  return (
    <li className="flex flex-col gap-2 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span
          aria-hidden="true"
          className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-bold ${
            step.doneAt ? 'bg-good text-surface' : 'border border-line'
          }`}
        >
          {step.index + 1}
        </span>
        <span className="font-bold">{step.label}</span>
        {step.hint ? (
          <span className="text-sm text-muted">{step.hint}</span>
        ) : null}
      </div>
      {step.doneAt ? (
        <p className="text-sm text-muted">
          {TEXT.DONE_BY} {step.doneByName ?? ''} · {formatDateTime(step.doneAt)}
          {step.result ? ` · ${TEXT.RESULT}: ${step.result}` : ''}
        </p>
      ) : null}
      {isOpen && job.canEdit ? (
        <div className="max-w-xs">
          <SelectField
            label={`${TEXT.ASSIGNEE} (${step.label})`}
            placeholder={TEXT.NOBODY}
            options={page.users}
            value={step.assigneeUserId ?? ''}
            onChange={event =>
              page.step.run({
                id: job.id,
                index: step.index,
                isDone: Boolean(step.doneAt),
                result: step.result ?? undefined,
                assigneeUserId: event.target.value || undefined,
              })
            }
          />
        </div>
      ) : step.assigneeName ? (
        <p className="text-sm">
          {TEXT.ASSIGNEE}: {step.assigneeName}
        </p>
      ) : null}
      {canTick ? (
        step.doneAt ? (
          <div>
            <Button variant="ghost" onClick={() => tick(false)}>
              {TEXT.UNDO}
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-48 flex-1">
              <TextField
                label={`${TEXT.RESULT} (${step.label})`}
                value={result}
                onChange={event => setResult(event.target.value)}
              />
            </div>
            <Button isBusy={page.step.isBusy} onClick={() => tick(true)}>
              {TEXT.MARK_DONE}
            </Button>
          </div>
        )
      ) : null}
    </li>
  );
}
