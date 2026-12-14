import {
  fromJalaliDate,
  parseFlexibleDate,
  toJalaliDate,
} from './jalali-date.util';

describe('jalali dates', () => {
  it('formats a Gregorian date as Jalali', () => {
    expect(toJalaliDate('2024-12-14')).toBe('1403/09/24');
    expect(toJalaliDate('2025-03-21')).toBe('1404/01/01');
    expect(toJalaliDate(null)).toBe('');
  });

  it('reads a Jalali date back', () => {
    expect(fromJalaliDate(1403, 9, 24)?.toISOString().slice(0, 10)).toBe(
      '2024-12-14'
    );
    expect(fromJalaliDate(1403, 12, 30)?.toISOString().slice(0, 10)).toBe(
      '2025-03-20'
    );
    expect(fromJalaliDate(1404, 12, 30)).toBeNull();
  });

  it('accepts Jalali and ISO text', () => {
    expect(parseFlexibleDate('1403-9-24')?.toISOString().slice(0, 10)).toBe(
      '2024-12-14'
    );
    expect(parseFlexibleDate('2024-12-14')).not.toBeNull();
    expect(parseFlexibleDate('hello')).toBeNull();
  });
});
