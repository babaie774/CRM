import { createHash, randomBytes } from 'node:crypto';

import {
  API_KEY_ID_BYTES,
  API_KEY_PREFIX,
  API_KEY_SECRET_BYTES,
} from '../constant';

export interface NewApiKey {
  /** The full key, shown to the user once. */
  key: string;
  displayPrefix: string;
  hash: string;
}

export const hashApiKey = (key: string): string =>
  createHash('sha256').update(key).digest('hex');

/** crm_<id>_<secret>: the id part is shown in lists, the whole key is hashed. */
export const createApiKey = (): NewApiKey => {
  const id = randomBytes(API_KEY_ID_BYTES).toString('hex');
  const secret = randomBytes(API_KEY_SECRET_BYTES).toString('base64url');
  const key = `${API_KEY_PREFIX}_${id}_${secret}`;
  return {
    key,
    displayPrefix: `${API_KEY_PREFIX}_${id}`,
    hash: hashApiKey(key),
  };
};
