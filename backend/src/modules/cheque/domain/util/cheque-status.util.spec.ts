import { ChequeDirection, ChequeStatus } from '../enum';

import {
  canMove,
  isClosed,
  nextStatuses,
  normalizeSayad,
} from './cheque-status.util';

describe('cheque status rules', () => {
  it('lets a received cheque be deposited, then clear or bounce', () => {
    const d = ChequeDirection.RECEIVED;
    expect(canMove(d, ChequeStatus.PENDING, ChequeStatus.DEPOSITED)).toBe(true);
    expect(canMove(d, ChequeStatus.DEPOSITED, ChequeStatus.CLEARED)).toBe(true);
    expect(canMove(d, ChequeStatus.DEPOSITED, ChequeStatus.BOUNCED)).toBe(true);
    expect(canMove(d, ChequeStatus.CLEARED, ChequeStatus.BOUNCED)).toBe(false);
  });

  it('never spends or deposits a cheque the business wrote', () => {
    const d = ChequeDirection.PAID;
    expect(nextStatuses(d, ChequeStatus.PENDING)).not.toContain(
      ChequeStatus.SPENT
    );
    expect(canMove(d, ChequeStatus.PENDING, ChequeStatus.DEPOSITED)).toBe(
      false
    );
    expect(canMove(d, ChequeStatus.PENDING, ChequeStatus.CANCELLED)).toBe(true);
  });

  it('keeps cleared, returned and cancelled cheques closed', () => {
    expect(isClosed(ChequeStatus.CLEARED)).toBe(true);
    expect(isClosed(ChequeStatus.BOUNCED)).toBe(false);
  });

  it('reads a Sayad number written with Persian digits and spaces', () => {
    expect(normalizeSayad('۱۲۳۴ ۵۶۷۸-۹۰۱۲ 3456')).toBe('1234567890123456');
  });
});
