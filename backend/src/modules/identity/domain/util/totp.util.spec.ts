import {
  base32Decode,
  base32Encode,
  newTotpSecret,
  totpCode,
  verifyTotp,
} from './totp.util';

describe('totp', () => {
  // RFC 6238 test secret "12345678901234567890" (SHA-1).
  const secret = base32Encode(Buffer.from('12345678901234567890'));

  it('round-trips base32', () => {
    expect(base32Decode(secret).toString()).toBe('12345678901234567890');
  });

  it('matches the RFC 6238 test vectors', () => {
    expect(totpCode(secret, new Date(59_000))).toBe('287082');
    expect(totpCode(secret, new Date(1_111_111_109_000))).toBe('081804');
    expect(totpCode(secret, new Date(2_000_000_000_000))).toBe('279037');
  });

  it('accepts one step of clock drift but not more', () => {
    const at = new Date(1_111_111_109_000);
    const code = totpCode(secret, at);
    expect(verifyTotp(secret, code, new Date(at.getTime() + 30_000))).toBe(
      true
    );
    expect(verifyTotp(secret, code, new Date(at.getTime() + 90_000))).toBe(
      false
    );
    expect(verifyTotp(secret, 'abc', at)).toBe(false);
  });

  it('makes a 32-character secret', () => {
    expect(newTotpSecret()).toMatch(/^[A-Z2-7]{32}$/);
  });
});
