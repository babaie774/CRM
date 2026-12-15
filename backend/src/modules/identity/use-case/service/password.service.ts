import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

import { Injectable } from '@nestjs/common';

import { SCRYPT_KEY_LENGTH, SCRYPT_SALT_BYTES } from '../../domain/constant';
import { verifyTotp } from '../../domain/util';

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keyLength: number
) => Promise<Buffer>;

const HASH_PREFIX = 'scrypt';

/**
 * Credential checks: password hashing with scrypt (async, no native module;
 * format scrypt$salt$hash) and the authenticator-app code (12.09).
 */
@Injectable()
export class PasswordService {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(SCRYPT_SALT_BYTES);
    const key = await scryptAsync(password, salt, SCRYPT_KEY_LENGTH);
    return [HASH_PREFIX, salt.toString('base64'), key.toString('base64')].join(
      '$'
    );
  }

  async verify(
    password: string,
    stored: string | null | undefined
  ): Promise<boolean> {
    const [prefix, saltText, keyText] = (stored ?? '').split('$');
    if (prefix !== HASH_PREFIX || !saltText || !keyText) {
      return false;
    }
    const expected = Buffer.from(keyText, 'base64');
    const actual = await scryptAsync(
      password,
      Buffer.from(saltText, 'base64'),
      expected.length
    );
    return timingSafeEqual(expected, actual);
  }

  /** True when the code matches the secret now (one 30 s step of drift allowed). */
  verifyOneTimeCode(secret: string | null | undefined, code: string): boolean {
    return Boolean(secret) && verifyTotp(secret as string, code);
  }
}
