import { createHash } from 'node:crypto';

import { LEAD_FORM_MIN_FILL_MS } from '../constant';

/** True when the hidden field was filled or the form came back too fast (02.12). */
export const looksAutomated = (
  honeypot: string | undefined,
  renderedAt: number | undefined,
  now: number
): boolean =>
  Boolean(honeypot?.trim()) ||
  renderedAt === undefined ||
  now - renderedAt < LEAD_FORM_MIN_FILL_MS;

export const hashAddress = (formId: string, address: string): string =>
  createHash('sha256').update(`${formId}:${address}`).digest('hex');
