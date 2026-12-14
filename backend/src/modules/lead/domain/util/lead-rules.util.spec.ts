import { LeadStatus } from '../enum';

import { effectiveScore, isReopening, needsReview } from './lead-rules.util';

describe('lead rules', () => {
  it('sends a lead without a real name or valid phone to review', () => {
    expect(needsReview('Ali Rezaei', '09121234567')).toBe(false);
    expect(needsReview('', '09121234567')).toBe(true);
    expect(needsReview('A', '09121234567')).toBe(true);
    expect(needsReview(null, '09121234567')).toBe(true);
    expect(needsReview('Ali', '12345')).toBe(true);
    expect(needsReview('Ali', '02188881234')).toBe(false);
  });

  it('treats leaving a closed state as reopening', () => {
    expect(isReopening(LeadStatus.LOST, LeadStatus.NEW)).toBe(true);
    expect(isReopening(LeadStatus.CONVERTED, LeadStatus.RESPONDED)).toBe(true);
    expect(isReopening(LeadStatus.NEW, LeadStatus.LOST)).toBe(false);
    expect(isReopening(LeadStatus.LOST, LeadStatus.INVALID)).toBe(false);
  });

  it('prefers the manual score', () => {
    expect(effectiveScore(null, 30)).toBe(30);
    expect(effectiveScore(5, 30)).toBe(5);
    expect(effectiveScore(0, 30)).toBe(0);
  });
});
