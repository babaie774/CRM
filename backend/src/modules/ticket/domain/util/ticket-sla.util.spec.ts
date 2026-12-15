import { TicketPriority, TicketStatus } from '../enum';

import {
  canMoveTicket,
  computeSlaDueTimes,
  isSlaBreached,
} from './ticket-sla.util';

const OPENED = new Date('2026-12-14T08:00:00.000Z');
const HOUR = 3_600_000;

describe('ticket SLA', () => {
  it('uses the default hours when there is no category', () => {
    const due = computeSlaDueTimes(OPENED, TicketPriority.NORMAL, null);
    expect(due.firstResponseDueAt.getTime() - OPENED.getTime()).toBe(4 * HOUR);
    expect(due.resolveDueAt.getTime() - OPENED.getTime()).toBe(48 * HOUR);
  });

  it('makes urgent tickets four times faster', () => {
    const due = computeSlaDueTimes(OPENED, TicketPriority.URGENT, {
      responseHours: 8,
      resolveHours: 24,
    });
    expect(due.firstResponseDueAt.getTime() - OPENED.getTime()).toBe(2 * HOUR);
    expect(due.resolveDueAt.getTime() - OPENED.getTime()).toBe(6 * HOUR);
  });

  it('gives low priority twice the time', () => {
    const due = computeSlaDueTimes(OPENED, TicketPriority.LOW, {
      responseHours: 1,
      resolveHours: 10,
    });
    expect(due.resolveDueAt.getTime() - OPENED.getTime()).toBe(20 * HOUR);
  });

  it('allows reopening a resolved ticket but never a closed one', () => {
    expect(canMoveTicket(TicketStatus.RESOLVED, TicketStatus.IN_PROGRESS)).toBe(
      true
    );
    expect(canMoveTicket(TicketStatus.CLOSED, TicketStatus.IN_PROGRESS)).toBe(
      false
    );
    expect(canMoveTicket(TicketStatus.OPEN, TicketStatus.OPEN)).toBe(false);
  });

  it('flags a late first answer and a late resolution', () => {
    const base = {
      status: TicketStatus.OPEN,
      firstResponseDueAt: new Date(OPENED.getTime() + HOUR),
      resolveDueAt: new Date(OPENED.getTime() + 10 * HOUR),
      firstRespondedAt: null,
    };
    const later = new Date(OPENED.getTime() + 2 * HOUR);
    expect(isSlaBreached(base, later)).toBe(true);
    expect(isSlaBreached({ ...base, firstRespondedAt: OPENED }, later)).toBe(
      false
    );
    expect(
      isSlaBreached(
        { ...base, firstRespondedAt: OPENED },
        new Date(OPENED.getTime() + 11 * HOUR)
      )
    ).toBe(true);
  });

  it('stops the clock once the ticket is resolved', () => {
    expect(
      isSlaBreached(
        {
          status: TicketStatus.RESOLVED,
          firstResponseDueAt: OPENED,
          resolveDueAt: OPENED,
          firstRespondedAt: null,
        },
        new Date(OPENED.getTime() + HOUR)
      )
    ).toBe(false);
  });
});
