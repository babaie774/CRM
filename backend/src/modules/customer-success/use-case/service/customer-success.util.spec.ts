import { FollowUpReason } from '../../domain/enum';

import { followUpReason } from './customer-success.service';
import { healthScore } from './customer-usage.service';

const DAY = 86_400_000;
const NOW = Date.parse('2026-12-15T00:00:00Z');

describe('healthScore', () => {
  it('is 100 for a business that uses everything', () => {
    expect(
      healthScore({
        activeUsers: 5,
        previousActiveUsers: 5,
        userCount: 5,
        usedSections: 4,
        knownSections: 4,
        setupPercent: 100,
      })
    ).toBe(100);
  });

  it('is 0 for a business nobody uses', () => {
    expect(
      healthScore({
        activeUsers: 0,
        previousActiveUsers: 0,
        userCount: 5,
        usedSections: 0,
        knownSections: 4,
        setupPercent: 0,
      })
    ).toBe(0);
  });
});

describe('followUpReason', () => {
  const row = { tenantId: 't', activeUsers: 4, previousActiveUsers: 4 };

  it('flags a drop of more than half', () => {
    expect(
      followUpReason(
        { ...row, activeUsers: 1, lastActiveDay: '2026-12-14' },
        NOW
      )
    ).toBe(FollowUpReason.USAGE_DROP);
  });

  it('flags a business with no use for two weeks', () => {
    const day = new Date(NOW - 20 * DAY).toISOString().slice(0, 10);
    expect(
      followUpReason(
        { ...row, activeUsers: 0, previousActiveUsers: 0, lastActiveDay: day },
        NOW
      )
    ).toBe(FollowUpReason.INACTIVE);
  });

  it('leaves a steady business alone', () => {
    expect(followUpReason({ ...row, lastActiveDay: '2026-12-14' }, NOW)).toBe(
      null
    );
  });
});
