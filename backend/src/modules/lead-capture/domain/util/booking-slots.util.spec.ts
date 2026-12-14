import { freeSlots } from './booking-slots.util';

const booking = {
  userIds: ['a', 'b'],
  title: 'Meeting',
  minutes: 60,
  daysAhead: 2,
  dayStart: '09:00',
  dayEnd: '12:00',
  weekdays: [0, 1, 2, 3, 4, 5, 6],
};

describe('freeSlots', () => {
  // 2026-12-14 03:00 UTC = 06:30 in Tehran, a Monday.
  const now = new Date('2026-12-14T03:00:00Z');

  it('offers working-hour slots in Tehran time for each day', () => {
    const slots = freeSlots(booking, [], now);
    expect(slots).toHaveLength(6);
    // 09:00 Tehran = 05:30 UTC.
    expect(slots[0].startsAt.toISOString()).toBe('2026-12-14T05:30:00.000Z');
    expect(slots[0].userIds).toEqual(['a', 'b']);
  });

  it('offers only the users who are free', () => {
    const taken = [
      {
        userId: 'a',
        startsAt: new Date('2026-12-14T05:30:00Z'),
        endsAt: new Date('2026-12-14T06:30:00Z'),
      },
      {
        userId: 'b',
        startsAt: new Date('2026-12-14T06:30:00Z'),
        endsAt: new Date('2026-12-14T07:30:00Z'),
      },
    ];
    const slots = freeSlots(booking, taken, now);
    expect(slots[0].userIds).toEqual(['b']);
    expect(slots[1].userIds).toEqual(['a']);
  });

  it('skips days that are not working days and slots too soon', () => {
    const late = new Date('2026-12-14T06:00:00Z'); // 09:30 Tehran
    const slots = freeSlots({ ...booking, weekdays: [1] }, [], late);
    // Only Monday: 10:00 is under an hour away, so 11:00 is the first.
    expect(slots.map(slot => slot.startsAt.toISOString())).toEqual([
      '2026-12-14T07:30:00.000Z',
    ]);
  });
});
