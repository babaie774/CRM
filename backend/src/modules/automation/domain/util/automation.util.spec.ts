import { minutesBefore, nextAutomationAttemptAt } from './automation.util';

describe('automation retry times', () => {
  const now = new Date('2026-01-01T00:00:00Z');

  it('waits longer after each failure, then keeps the last wait', () => {
    expect(nextAutomationAttemptAt(1, now).toISOString()).toBe(
      '2026-01-01T00:01:00.000Z'
    );
    expect(nextAutomationAttemptAt(4, now).toISOString()).toBe(
      '2026-01-01T02:00:00.000Z'
    );
    expect(nextAutomationAttemptAt(9, now).toISOString()).toBe(
      '2026-01-01T02:00:00.000Z'
    );
  });

  it('counts minutes back', () => {
    expect(minutesBefore(now, 15).toISOString()).toBe(
      '2025-12-31T23:45:00.000Z'
    );
  });
});
