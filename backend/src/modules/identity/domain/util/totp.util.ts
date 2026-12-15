import { createHmac, randomBytes } from 'node:crypto';

/**
 * Time-based one-time codes (RFC 6238) for two-step sign-in (12.09): the
 * same 6-digit codes that Google Authenticator and similar apps show.
 */
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const BITS_PER_CHAR = 5;
const BITS_PER_BYTE = 8;
const SECRET_BYTES = 20;
const STEP_SECONDS = 30;
const DIGITS = 6;
const MS_IN_SECOND = 1000;
const LOW_FOUR_BITS = 0x0f;
const LOW_31_BITS = 0x7fffffff;
const COUNTER_BYTES = 8;
const BYTE_MASK = 0xff;
const TEN = 10;

export const base32Encode = (bytes: Buffer): string => {
  let bits = 0;
  let value = 0;
  let text = '';
  for (const byte of bytes) {
    value = (value << BITS_PER_BYTE) | byte;
    bits += BITS_PER_BYTE;
    while (bits >= BITS_PER_CHAR) {
      text +=
        ALPHABET[(value >>> (bits - BITS_PER_CHAR)) & (ALPHABET.length - 1)];
      bits -= BITS_PER_CHAR;
    }
  }
  if (bits > 0)
    text += ALPHABET[(value << (BITS_PER_CHAR - bits)) & (ALPHABET.length - 1)];
  return text;
};

export const base32Decode = (text: string): Buffer => {
  const clean = text.replace(/[\s=-]/g, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of clean) {
    const index = ALPHABET.indexOf(char);
    if (index < 0) continue;
    value = (value << BITS_PER_CHAR) | index;
    bits += BITS_PER_CHAR;
    if (bits >= BITS_PER_BYTE) {
      bytes.push((value >>> (bits - BITS_PER_BYTE)) & BYTE_MASK);
      bits -= BITS_PER_BYTE;
    }
  }
  return Buffer.from(bytes);
};

export const newTotpSecret = (): string =>
  base32Encode(randomBytes(SECRET_BYTES));

export const totpCode = (secret: string, at: Date): string => {
  let counter = Math.floor(at.getTime() / MS_IN_SECOND / STEP_SECONDS);
  const message = Buffer.alloc(COUNTER_BYTES);
  for (let index = COUNTER_BYTES - 1; index >= 0; index -= 1) {
    message[index] = counter & BYTE_MASK;
    counter = Math.floor(counter / (BYTE_MASK + 1));
  }
  const hash = createHmac('sha1', base32Decode(secret))
    .update(message)
    .digest();
  const offset = hash[hash.length - 1] & LOW_FOUR_BITS;
  const number = hash.readUInt32BE(offset) & LOW_31_BITS;
  return String(number % TEN ** DIGITS).padStart(DIGITS, '0');
};

/** Accepts the code of this 30 s step and one step either side (clock drift). */
export const verifyTotp = (
  secret: string,
  code: string,
  at: Date = new Date()
): boolean => {
  const clean = code.replace(/\s/g, '');
  if (!/^\d{6}$/.test(clean)) return false;
  return [-1, 0, 1].some(
    step =>
      totpCode(
        secret,
        new Date(at.getTime() + step * STEP_SECONDS * MS_IN_SECOND)
      ) === clean
  );
};

export const otpauthUrl = (
  secret: string,
  account: string,
  issuer: string
): string =>
  `otpauth://totp/${encodeURIComponent(`${issuer}:${account}`)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&digits=${DIGITS}&period=${STEP_SECONDS}`;
