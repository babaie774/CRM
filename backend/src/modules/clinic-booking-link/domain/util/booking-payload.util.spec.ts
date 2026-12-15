import { parseBookings } from './booking-payload.util';

describe('parseBookings', () => {
  it('reads one booking', () => {
    expect(
      parseBookings({
        id: 991,
        name: ' Sara ',
        mobile: '09121234567',
        doctorId: 'dr-7',
        startsAt: '2026-12-20T06:30:00Z',
      })
    ).toEqual([
      {
        externalId: '991',
        isCancel: false,
        name: 'Sara',
        phone: '09121234567',
        doctorRef: 'dr-7',
        startsAt: new Date('2026-12-20T06:30:00Z'),
      },
    ]);
  });

  it('reads a batch with a cancel and drops rows without an id', () => {
    const rows = parseBookings({
      bookings: [
        { id: 'a', status: 'cancelled' },
        { name: 'no id' },
        'junk',
        { externalId: 'b', startsAt: 'not a date' },
      ],
    });
    expect(
      rows.map(row => [row.externalId, row.isCancel, row.startsAt])
    ).toEqual([
      ['a', true, null],
      ['b', false, null],
    ]);
  });

  it('gives nothing for an empty body', () => {
    expect(parseBookings(undefined)).toEqual([]);
  });
});
