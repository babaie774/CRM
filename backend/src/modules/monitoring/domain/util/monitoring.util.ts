import { createHash } from 'node:crypto';

import { FINGERPRINT_LENGTH } from '../constant';
import { ErrorInput } from '../interface';

/** Same source, route and message (numbers and ids ignored) = same event. */
export const errorFingerprint = (input: ErrorInput): string => {
  const firstLine = input.message.split('\n')[0] ?? '';
  const shape = firstLine.replace(/[0-9a-f-]{8,}|\d+/gi, '#');
  return createHash('sha256')
    .update(`${input.source}|${input.method}|${input.route}|${shape}`)
    .digest('hex')
    .slice(0, FINGERPRINT_LENGTH);
};

/** The value at a share (0–1) of sorted numbers; 0 for none. */
export const percentile = (sorted: number[], share: number): number => {
  if (!sorted.length) return 0;
  const index = Math.min(sorted.length - 1, Math.floor(share * sorted.length));
  return sorted[index] ?? 0;
};

export const fillSlots = (
  text: string,
  values: Record<string, string>
): string =>
  Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, value),
    text
  );
