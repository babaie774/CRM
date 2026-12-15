import { CallDirection } from '../enum';

import { customerSide, secondsBetween } from './call.util';

describe('call util', () => {
  it('counts whole seconds between two times', () => {
    const from = new Date('2026-12-14T10:00:00.000Z');
    const to = new Date('2026-12-14T10:02:05.400Z');
    expect(secondsBetween(from, to)).toBe(125);
  });

  it('never gives negative seconds when clocks disagree', () => {
    const from = new Date('2026-12-14T10:00:05Z');
    expect(secondsBetween(from, new Date('2026-12-14T10:00:00Z'))).toBe(0);
  });

  it('gives null when a time is missing', () => {
    expect(secondsBetween(null, new Date())).toBeNull();
  });

  it('takes the caller for inbound and the callee for outbound', () => {
    expect(customerSide(CallDirection.INBOUND, '0912', '201')).toBe('0912');
    expect(customerSide(CallDirection.OUTBOUND, '201', '0912')).toBe('0912');
  });
});
