import { readEligibility, readTrackingCode } from './insurance-response.util';

describe('readEligibility', () => {
  it('reads a covered answer', () => {
    expect(
      readEligibility({
        covered: true,
        planName: 'Tamin - main',
        coverPercent: 70,
        validUntil: '2027-03-20T00:00:00Z',
        message: ' ok ',
      })
    ).toEqual({
      isCovered: true,
      planName: 'Tamin - main',
      coverPercent: 70,
      validUntil: '2027-03-20',
      message: 'ok',
    });
  });

  it('treats an odd answer as not covered', () => {
    expect(
      readEligibility({ covered: 'yes', coverPercent: 140, validUntil: 'soon' })
    ).toEqual({
      isCovered: false,
      planName: null,
      coverPercent: null,
      validUntil: null,
      message: null,
    });
    expect(readEligibility(null).isCovered).toBe(false);
  });
});

describe('readTrackingCode', () => {
  it('needs a non-empty string', () => {
    expect(readTrackingCode({ trackingCode: 'RX-12' })).toBe('RX-12');
    expect(readTrackingCode({ trackingCode: 12 })).toBeNull();
    expect(readTrackingCode(undefined)).toBeNull();
  });
});
