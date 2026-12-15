import {
  derivePortalSecret,
  isSameHex,
  randomCode,
  randomToken,
  sha256Hex,
} from './portal-secret.util';

describe('portal secrets', () => {
  it('makes 6-digit codes and long random tokens', () => {
    for (let index = 0; index < 50; index += 1) {
      expect(randomCode()).toMatch(/^\d{6}$/);
    }
    expect(randomToken().length).toBeGreaterThanOrEqual(43);
    expect(randomToken()).not.toBe(randomToken());
  });

  it('compares hashes in constant time', () => {
    expect(isSameHex(sha256Hex('a'), sha256Hex('a'))).toBe(true);
    expect(isSameHex(sha256Hex('a'), sha256Hex('b'))).toBe(false);
    expect(isSameHex('ab', 'abc')).toBe(false);
  });

  it('derives a key that differs from the staff key', () => {
    const key = derivePortalSecret('staff-secret', 'portal');
    expect(key).not.toBe('staff-secret');
    expect(key).toBe(derivePortalSecret('staff-secret', 'portal'));
  });
});
