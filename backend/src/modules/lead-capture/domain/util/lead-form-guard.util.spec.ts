import { hashAddress, looksAutomated } from './lead-form-guard.util';

describe('lead form guard', () => {
  const now = 1_000_000;

  it('flags a filled honeypot', () => {
    expect(looksAutomated('http://spam', now - 60_000, now)).toBe(true);
  });

  it('flags a missing or too recent render time', () => {
    expect(looksAutomated(undefined, undefined, now)).toBe(true);
    expect(looksAutomated('', now - 1000, now)).toBe(true);
  });

  it('lets a normal person through', () => {
    expect(looksAutomated('', now - 20_000, now)).toBe(false);
  });

  it('hashes the address per form', () => {
    expect(hashAddress('a', '1.2.3.4')).toHaveLength(64);
    expect(hashAddress('a', '1.2.3.4')).not.toBe(hashAddress('b', '1.2.3.4'));
  });
});
