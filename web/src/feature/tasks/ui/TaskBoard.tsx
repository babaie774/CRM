'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import type { Task } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  PRIORITY_LABELS,
  PRIORITY_TONES,
  TASKS_TEXT,
  VIEW_TABS,
} from '../constants/tasks-text';
import { useTasks } from '../hooks/useTasks';

import { TaskForm } from './TaskForm';

export function TaskBoard() {
  const tasks = useTasks();
  const [isCreating, setIsCreating] = useState(false);
  const [completing, setCompleting] = useState<Task | null>(null);
  const [resultNote, setResultNote] = useState('');
  const items = tasks.result?.items ?? [];

  const closeComplete = () => {
    setCompleting(null);
    setResultNote('');
  };

  const submitComplete = (event: FormEvent) => {
    event.preventDefault();
    if (completing)
      tasks.completeTask(completing.id, resultNote, closeComplete);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TASKS_TEXT.TITLE}
        actions={
          <Button onClick={() => setIsCreating(true)}>{TASKS_TEXT.NEW}</Button>
        }
      />
      <section className="rounded-lg border border-line bg-surface">
        <div
          role="tablist"
          aria-label={TASKS_TEXT.VIEWS_LABEL}
          className="flex gap-1 overflow-x-auto border-b border-line px-2"
        >
          {VIEW_TABS.map(tab => (
            <button
              key={tab.view}
              type="button"
              role="tab"
              aria-selected={tasks.view === tab.view}
              onClick={() => tasks.setView(tab.view)}
              className="min-h-11 border-b-2 border-transparent px-3 text-sm whitespace-nowrap text-muted focus-visible:outline-2 focus-visible:outline-accent aria-selected:border-sidebar aria-selected:font-bold aria-selected:text-ink"
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="p-2">
          {tasks.isLoading ? <LoadingRows /> : null}
          {tasks.hasError ? <ErrorNote text={TASKS_TEXT.LOAD_ERROR} /> : null}
          {tasks.result && items.length === 0 ? (
            <EmptyState text={TASKS_TEXT.EMPTY} />
          ) : null}
          <ul className="divide-y divide-line">
            {items.map(task => (
              <li
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 px-2 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold">{task.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span
                      className={task.isOverdue ? 'font-bold text-danger' : ''}
                    >
                      {task.isOverdue ? `${TASKS_TEXT.OVERDUE} · ` : ''}
                      {formatDateTime(task.dueAt)}
                    </span>
                    <Chip
                      label={PRIORITY_LABELS[task.priority]}
                      tone={PRIORITY_TONES[task.priority]}
                    />
                    {task.contactId && task.contactName ? (
                      <Link
                        href={`/contacts/${task.contactId}`}
                        className="hover:underline"
                      >
                        {task.contactName}
                      </Link>
                    ) : null}
                    {task.assigneeName ? (
                      <span>{task.assigneeName}</span>
                    ) : null}
                  </p>
                  {task.resultNote ? (
                    <p className="mt-1 text-xs">{task.resultNote}</p>
                  ) : null}
                </div>
                {task.status === 'open' ? (
                  <Button
                    variant="secondary"
                    onClick={() => setCompleting(task)}
                  >
                    {TASKS_TEXT.DONE}
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </section>
      {tasks.result ? (
        <Pagination
          page={tasks.page}
          limit={tasks.result.limit}
          total={tasks.result.total}
          onChange={tasks.setPage}
        />
      ) : null}
      <Modal
        title={TASKS_TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <TaskForm
          isSaving={tasks.isCreating}
          error={tasks.createError}
          onSubmit={input =>
            tasks.createTask(input, () => setIsCreating(false))
          }
        />
      </Modal>
      <Modal
        title={TASKS_TEXT.COMPLETE_TITLE}
        isOpen={completing !== null}
        onClose={closeComplete}
      >
        <form onSubmit={submitComplete} className="flex flex-col gap-3">
          <p className="text-sm font-bold">{completing?.title}</p>
          <TextField
            label={TASKS_TEXT.RESULT}
            hint={TASKS_TEXT.RESULT_HINT}
            value={resultNote}
            onChange={event => setResultNote(event.target.value)}
          />
          {tasks.completeError ? (
            <p role="alert" className="text-sm text-danger">
              {tasks.completeError}
            </p>
          ) : null}
          <div className="flex justify-end">
            <Button type="submit" isBusy={tasks.isCompleting}>
              {TASKS_TEXT.DONE}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
