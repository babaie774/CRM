'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { SelectField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatTime, formatWeekday } from '@/shared/utils/format';

import {
  PRIORITY_LABELS,
  PRIORITY_TONES,
  TASK_PATHS,
  TASK_TEXT as TEXT,
  TASKS_TEXT,
} from '../constants/tasks-text';
import { useTaskCalendar, type CalendarEntry } from '../hooks/useTaskCalendar';

const linkClass =
  'inline-flex min-h-9 items-center font-bold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';
const pageLinkClass =
  'inline-flex min-h-10 items-center rounded-lg border border-line bg-surface px-4 text-sm hover:bg-page focus-visible:outline-2 focus-visible:outline-accent';

function Entry({ entry }: { entry: CalendarEntry }) {
  if (entry.kind === 'appointment') {
    const item = entry.appointment;
    return (
      <li className="flex flex-wrap items-center gap-2 px-4 py-2 text-sm">
        <span dir="ltr" className="w-12 text-muted">
          {formatTime(item.startsAt)}
        </span>
        <Chip label={TEXT.APPOINTMENT} tone="neutral" />
        <Link href={TASK_PATHS.appointments} className={linkClass}>
          {item.title}
        </Link>
        {item.contactName ? (
          <span className="text-xs text-muted">{item.contactName}</span>
        ) : null}
      </li>
    );
  }
  const task = entry.task;
  return (
    <li className="flex flex-wrap items-center gap-2 px-4 py-2 text-sm">
      <span dir="ltr" className="w-12 text-muted">
        {formatTime(task.dueAt)}
      </span>
      <Chip
        label={PRIORITY_LABELS[task.priority]}
        tone={PRIORITY_TONES[task.priority]}
      />
      <Link
        href={TASK_PATHS.one(task.id)}
        className={`${linkClass} ${task.status === 'done' ? 'text-muted line-through' : ''}`}
      >
        {task.title}
      </Link>
      {task.isOverdue ? (
        <span className="text-xs font-bold text-danger">
          {TASKS_TEXT.OVERDUE}
        </span>
      ) : null}
      {task.assigneeName ? (
        <span className="text-xs text-muted">{task.assigneeName}</span>
      ) : null}
    </li>
  );
}

/** The week of tasks and appointments, day by day (07.04). */
export function TaskCalendar() {
  const week = useTaskCalendar();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={`${TASKS_TEXT.TITLE}: ${TEXT.CALENDAR}`}
        actions={
          <>
            <Link href={TASK_PATHS.list} className={pageLinkClass}>
              {TEXT.LIST}
            </Link>
            <Link href={TASK_PATHS.create} className={pageLinkClass}>
              {TASKS_TEXT.NEW}
            </Link>
          </>
        }
      />
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-lg border border-line bg-surface p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => week.setOffset(week.offset - 1)}
          >
            {TEXT.WEEK_PREV}
          </Button>
          <Button variant="secondary" onClick={() => week.setOffset(0)}>
            {TEXT.WEEK_THIS}
          </Button>
          <Button
            variant="secondary"
            onClick={() => week.setOffset(week.offset + 1)}
          >
            {TEXT.WEEK_NEXT}
          </Button>
          <span className="text-sm text-muted">
            {TEXT.WEEK_RANGE(
              formatWeekday(week.weekStart),
              formatWeekday(week.weekEnd)
            )}
          </span>
        </div>
        <div className="w-full sm:w-60">
          <SelectField
            label={TEXT.FILTER_ASSIGNEE}
            placeholder={TEXT.ALL}
            options={week.assignees}
            value={week.assigneeUserId}
            onChange={event => week.setAssignee(event.target.value)}
          />
        </div>
      </div>
      {week.isLoading ? <LoadingRows /> : null}
      {week.hasError ? <ErrorNote text={TEXT.CALENDAR_ERROR} /> : null}
      <div className="flex flex-col gap-3">
        {week.days.map(day => (
          <section
            key={day.date.toISOString()}
            aria-current={day.isToday ? 'date' : undefined}
            className={`rounded-lg border bg-surface ${day.isToday ? 'border-sidebar' : 'border-line'}`}
          >
            <h2 className="border-b border-line px-4 py-2 text-sm font-bold">
              {formatWeekday(day.date)}
            </h2>
            {day.entries.length === 0 ? (
              <p className="px-4 py-3 text-xs text-muted">{TEXT.DAY_EMPTY}</p>
            ) : (
              <ul className="divide-y divide-line">
                {day.entries.map(entry => (
                  <Entry
                    key={`${entry.kind}-${entry.kind === 'task' ? entry.task.id : entry.appointment.id}`}
                    entry={entry}
                  />
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
