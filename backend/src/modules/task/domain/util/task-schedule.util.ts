import { TaskRecurrence } from '../enum';

const DAYS_IN_WEEK = 7;

/** Next due time of a repeating task, from the one just finished. */
export const nextOccurrence = (
  from: Date,
  recurrence: TaskRecurrence
): Date | null => {
  const next = new Date(from);
  switch (recurrence) {
    case TaskRecurrence.DAILY:
      next.setDate(next.getDate() + 1);
      return next;
    case TaskRecurrence.WEEKLY:
      next.setDate(next.getDate() + DAYS_IN_WEEK);
      return next;
    case TaskRecurrence.MONTHLY:
      next.setMonth(next.getMonth() + 1);
      return next;
    default:
      return null;
  }
};

/** Keeps the same gap between reminder and due time on the next occurrence. */
export const shiftReminder = (
  dueAt: Date,
  remindAt: Date | null,
  nextDueAt: Date
): Date | null =>
  remindAt
    ? new Date(nextDueAt.getTime() - (dueAt.getTime() - remindAt.getTime()))
    : null;
