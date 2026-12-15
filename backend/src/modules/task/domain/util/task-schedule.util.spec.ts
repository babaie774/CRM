import { TaskRecurrence } from '../enum';

import { nextOccurrence, shiftReminder } from './task-schedule.util';

describe('task schedule', () => {
  const due = new Date('2026-12-14T10:00:00Z');

  it('moves a repeating task to its next date (07.03)', () => {
    expect(nextOccurrence(due, TaskRecurrence.DAILY)?.toISOString()).toBe(
      '2026-12-15T10:00:00.000Z'
    );
    expect(nextOccurrence(due, TaskRecurrence.WEEKLY)?.toISOString()).toBe(
      '2026-12-21T10:00:00.000Z'
    );
    expect(nextOccurrence(due, TaskRecurrence.MONTHLY)?.toISOString()).toBe(
      '2027-01-14T10:00:00.000Z'
    );
  });

  it('keeps the reminder gap on the next occurrence', () => {
    const remind = new Date('2026-12-14T09:30:00Z');
    const next = new Date('2026-12-15T10:00:00Z');
    expect(shiftReminder(due, remind, next)?.toISOString()).toBe(
      '2026-12-15T09:30:00.000Z'
    );
    expect(shiftReminder(due, null, next)).toBeNull();
  });
});
