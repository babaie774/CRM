import { ScheduleFrequency } from '../../domain/constant';
import { CustomReport } from '../../domain/entity';

import { isDue } from './report-schedule.service';

const report = (frequency: ScheduleFrequency, lastSentAt: Date | null) =>
  ({ frequency, lastSentAt }) as CustomReport;
const NOW = new Date('2026-12-15T03:30:00.000Z');
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86_400_000);

describe('isDue', () => {
  it('sends a new schedule at once and never an unscheduled report', () => {
    expect(isDue(report(ScheduleFrequency.WEEKLY, null), NOW)).toBe(true);
    expect(isDue(report(ScheduleFrequency.NONE, null), NOW)).toBe(false);
  });

  it('waits for the gap of the frequency', () => {
    expect(isDue(report(ScheduleFrequency.DAILY, daysAgo(1)), NOW)).toBe(true);
    expect(isDue(report(ScheduleFrequency.WEEKLY, daysAgo(3)), NOW)).toBe(
      false
    );
    expect(isDue(report(ScheduleFrequency.MONTHLY, daysAgo(30)), NOW)).toBe(
      true
    );
  });
});
