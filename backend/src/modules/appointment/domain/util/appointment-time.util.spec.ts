import { AppointmentStatus } from '../enum';

import {
  computeRemindAt,
  durationMinutes,
  formatForSms,
  isAttendanceStatus,
  rangesOverlap,
} from './appointment-time.util';

const at = (time: string): Date => new Date(`2026-12-15T${time}:00.000Z`);

describe('appointment time rules', () => {
  it('computes the reminder time or none', () => {
    expect(computeRemindAt(at('10:00'), 60)).toEqual(at('09:00'));
    expect(computeRemindAt(at('10:00'), null)).toBeNull();
  });

  it('treats touching ranges as free', () => {
    expect(
      rangesOverlap(at('09:00'), at('10:00'), at('10:00'), at('11:00'))
    ).toBe(false);
    expect(
      rangesOverlap(at('09:00'), at('10:30'), at('10:00'), at('11:00'))
    ).toBe(true);
    expect(
      rangesOverlap(at('09:00'), at('12:00'), at('10:00'), at('11:00'))
    ).toBe(true);
  });

  it('measures length in minutes', () => {
    expect(durationMinutes(at('09:00'), at('10:30'))).toBe(90);
  });

  it('knows which statuses are attendance', () => {
    expect(isAttendanceStatus(AppointmentStatus.NO_SHOW)).toBe(true);
    expect(isAttendanceStatus(AppointmentStatus.CONFIRMED)).toBe(false);
  });

  it('formats a Tehran-time Jalali date for SMS', () => {
    const text = formatForSms(new Date('2026-12-15T06:30:00.000Z'));
    expect(text.time).toBe('۱۰:۰۰');
    expect(text.date).toContain('آذر');
  });
});
