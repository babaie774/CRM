import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from 'node:crypto';

import { PORTAL_RESET_CODE_DIGITS, PORTAL_TOKEN_BYTES } from '../constant';

const DECIMAL = 10;

export const sha256Hex = (value: string): string =>
  createHash('sha256').update(value).digest('hex');

export const isSameHex = (left: string, right: string): boolean =>
  left.length === right.length &&
  timingSafeEqual(Buffer.from(left), Buffer.from(right));

export const randomToken = (): string =>
  randomBytes(PORTAL_TOKEN_BYTES).toString('base64url');

/** A numeric code with leading zeros kept, e.g. "042917". */
export const randomCode = (): string =>
  String(randomInt(0, DECIMAL ** PORTAL_RESET_CODE_DIGITS)).padStart(
    PORTAL_RESET_CODE_DIGITS,
    '0'
  );

/** The portal's own signing key, derived so it never equals the staff key. */
export const derivePortalSecret = (
  accessSecret: string,
  label: string
): string => createHmac('sha256', accessSecret).update(label).digest('hex');
