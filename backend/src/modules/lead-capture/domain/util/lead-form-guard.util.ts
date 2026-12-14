import { createHash } from 'node:crypto';

import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { LEAD_FORM_MESSAGES, LEAD_FORM_MIN_FILL_MS } from '../constant';
import { FormFieldMode } from '../enum';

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

/** The text a visitor gave for a field, after its mode (02.03). */
export const fieldValue = (
  mode: FormFieldMode,
  given: string | undefined
): string | undefined => {
  const text = mode === FormFieldMode.HIDDEN ? '' : (given?.trim() ?? '');
  if (mode === FormFieldMode.REQUIRED && !text) {
    throw AppException.badRequest(LEAD_FORM_MESSAGES.FIELD_REQUIRED);
  }
  return text || undefined;
};
