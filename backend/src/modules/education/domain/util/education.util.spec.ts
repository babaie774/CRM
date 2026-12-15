import { HealthLevel, PlanItemStatus, ServiceStatus } from '../enum';

import {
  addDays,
  daysBetween,
  healthOf,
  isCountedService,
  isGivenService,
  isSaturday,
  monthsBetween,
  planCompletion,
} from './education.util';

const entry = (status: PlanItemStatus) => ({
  itemIndex: 0,
  status,
  minutes: 0,
  correct: 0,
  wrong: 0,
  blank: 0,
});

describe('education util', () => {
  it('walks months across a year end', () => {
    expect(monthsBetween('2026-11-20', '2027-02-01')).toEqual([
      '2026-11',
      '2026-12',
      '2027-01',
      '2027-02',
    ]);
    expect(monthsBetween('2026-05-01', '2026-04-01')).toEqual([]);
  });

  it('adds and counts days', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(daysBetween('2026-12-10', '2026-12-14')).toBe(4);
    expect(isSaturday('2026-12-12')).toBe(true);
    expect(isSaturday('2026-12-14')).toBe(false);
  });

  it('counts a centre cancellation neither as used nor given', () => {
    expect(isCountedService(ServiceStatus.CANCELLED_BY_CENTER)).toBe(false);
    expect(isCountedService(ServiceStatus.CANCELLED_BY_CLIENT)).toBe(true);
    expect(isGivenService(ServiceStatus.CANCELLED_BY_CLIENT)).toBe(false);
    expect(isGivenService(ServiceStatus.COMPENSATION)).toBe(true);
  });

  it('weighs partial work as half', () => {
    expect(planCompletion(0, [])).toBeNull();
    expect(
      planCompletion(4, [
        entry(PlanItemStatus.DONE),
        entry(PlanItemStatus.PARTIAL),
        entry(PlanItemStatus.MISSED),
      ])
    ).toBe(38);
  });

  it('marks a silent, idle student as critical', () => {
    const base = {
      daysSinceReport: 1,
      missingReportDays: 3,
      completion: 90,
      clientCancelsThisMonth: 0,
      daysSincePortal: 1,
      portalIdleDays: 7,
      openRequests: 0,
    };
    expect(healthOf(base)).toEqual({
      score: 100,
      level: HealthLevel.GOOD,
      reasons: [],
    });
    const bad = healthOf({
      ...base,
      daysSinceReport: null,
      daysSincePortal: 9,
      completion: 20,
    });
    expect(bad.level).toBe(HealthLevel.CRITICAL);
    expect(bad.reasons).toEqual(['no_report', 'low_completion', 'portal_idle']);
  });
});
