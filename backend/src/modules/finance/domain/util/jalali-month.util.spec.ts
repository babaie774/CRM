import { addJalaliMonths } from './jalali-month.util';

describe('addJalaliMonths', () => {
  it('moves to the same day of the next Jalali month', () => {
    // 1 Farvardin 1405 -> 1 Ordibehesht 1405.
    expect(addJalaliMonths('2026-03-21', 1)).toBe('2026-04-21');
    // 23 Azar 1405 -> 23 Dey 1405.
    expect(addJalaliMonths('2026-12-14', 1)).toBe('2027-01-13');
  });

  it('keeps the last day when the next month is shorter', () => {
    // 31 Shahrivar 1405 -> 30 Mehr 1405.
    expect(addJalaliMonths('2026-09-22', 1)).toBe('2026-10-22');
  });

  it('adds a whole year and quarters', () => {
    expect(addJalaliMonths('2026-03-21', 12)).toBe('2027-03-21');
    expect(addJalaliMonths('2026-03-21', 3)).toBe('2026-06-22');
  });
});
