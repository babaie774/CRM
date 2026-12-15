'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  PRIORITY_LABELS,
  PRIORITY_TONES,
  RECURRENCE_LABELS,
  STATUS_LABELS,
  STATUS_TONES,
  TASK_PATHS,
  TASK_TEXT as TEXT,
  TASKS_TEXT,
} from '../constants/tasks-text';
import type { Task } from '../hooks/types';
import { useTaskDetail } from '../hooks/useTaskDetail';

import { TaskEditor } from './TaskEditor';

const RESULT_MAX = 4000;
const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

function factsOf(task: Task): [string, ReactNode][] {
  const rows: [string, ReactNode][] = [
    [
      TEXT.STATUS,
      <Chip
        key="status"
        label={STATUS_LABELS[task.status]}
        tone={STATUS_TONES[task.status]}
      />,
    ],
    [
      TASKS_TEXT.DUE,
      <span key="due" className={task.isOverdue ? 'font-bold text-danger' : ''}>
        {task.isOverdue ? `${TASKS_TEXT.OVERDUE} · ` : ''}
        {formatDateTime(task.dueAt)}
      </span>,
    ],
    [TEXT.REMIND, formatDateTime(task.remindAt)],
    [
      TASKS_TEXT.PRIORITY,
      <Chip
        key="priority"
        label={PRIORITY_LABELS[task.priority]}
        tone={PRIORITY_TONES[task.priority]}
      />,
    ],
    [TEXT.RECURRENCE, RECURRENCE_LABELS[task.recurrence]],
    [TASKS_TEXT.ASSIGNEE, task.assigneeName ?? TEXT.NONE],
    [TEXT.CREATED_AT, formatDateTime(task.createdAt)],
  ];
  if (task.contactId) {
    rows.push([
      TASKS_TEXT.CONTACT,
      <Link
        key="contact"
        href={TASK_PATHS.contact(task.contactId)}
        className={linkClass}
      >
        {task.contactName ?? TEXT.NONE}
      </Link>,
    ]);
  }
  if (task.description) {
    rows.push([
      TASKS_TEXT.DESCRIPTION,
      <span key="description" className="whitespace-pre-line">
        {task.description}
      </span>,
    ]);
  }
  if (task.completedAt) {
    rows.push([TEXT.COMPLETED_AT, formatDateTime(task.completedAt)]);
  }
  if (task.resultNote) rows.push([TASKS_TEXT.RESULT, task.resultNote]);
  return rows;
}

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="whitespace-nowrap text-muted">{label}</dt>
          <dd className="min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

interface TaskDetailPageProps {
  id: string;
  aside?: ReactNode;
}

/** One task: facts, edit or reassign, done with a result, cancel, reopen. */
export function TaskDetailPage({ id, aside }: TaskDetailPageProps) {
  const router = useRouter();
  const detail = useTaskDetail(id);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [resultNote, setResultNote] = useState('');
  const task = detail.task;

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !task) return <ErrorNote text={TEXT.NOT_FOUND} />;
  const isOpen = task.status === 'open';
  const actionError =
    detail.complete.error ?? detail.cancel.error ?? detail.reopen.error;

  const submitDone = (event: FormEvent) => {
    event.preventDefault();
    detail.complete.run(
      {
        id: task.id,
        resultNote: resultNote.trim() || undefined,
        title: task.title,
      },
      () => setResultNote('')
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={task.title}
        actions={
          <>
            {isOpen ? (
              <Button
                variant="secondary"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? TEXT.CLOSE_EDIT : TEXT.EDIT}
              </Button>
            ) : null}
            {isOpen ? (
              <Button
                variant="secondary"
                isBusy={detail.cancel.isBusy}
                onClick={() => detail.cancel.run(task.id)}
              >
                {TEXT.CANCEL}
              </Button>
            ) : (
              <Button
                variant="secondary"
                isBusy={detail.reopen.isBusy}
                onClick={() => detail.reopen.run(task.id)}
              >
                {TEXT.REOPEN}
              </Button>
            )}
            <Button variant="danger" onClick={() => setIsDeleting(true)}>
              {TEXT.DELETE}
            </Button>
          </>
        }
      />
      {actionError ? <ErrorNote text={actionError} /> : null}
      {isEditing && isOpen ? (
        <TaskEditor
          key={task.id}
          initial={task}
          onSaved={() => setIsEditing(false)}
        />
      ) : null}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel title={TEXT.DETAILS}>
          <Facts rows={factsOf(task)} />
        </Panel>
        <div className="flex flex-col gap-4">
          {isOpen ? (
            <Panel title={TASKS_TEXT.COMPLETE_TITLE}>
              <form onSubmit={submitDone} className="flex flex-col gap-3">
                <TextField
                  label={TASKS_TEXT.RESULT}
                  hint={TASKS_TEXT.RESULT_HINT}
                  value={resultNote}
                  maxLength={RESULT_MAX}
                  onChange={event => setResultNote(event.target.value)}
                />
                <div className="flex justify-end">
                  <Button type="submit" isBusy={detail.complete.isBusy}>
                    {TASKS_TEXT.DONE}
                  </Button>
                </div>
              </form>
            </Panel>
          ) : null}
          {aside}
        </div>
      </div>
      <ConfirmModal
        title={TEXT.DELETE}
        message={TEXT.DELETE_CONFIRM}
        confirmLabel={TEXT.DELETE}
        isOpen={isDeleting}
        isBusy={detail.remove.isBusy}
        error={detail.remove.error}
        onConfirm={() =>
          detail.remove.run(id, () => router.push(TASK_PATHS.list))
        }
        onClose={() => setIsDeleting(false)}
      />
    </div>
  );
}
