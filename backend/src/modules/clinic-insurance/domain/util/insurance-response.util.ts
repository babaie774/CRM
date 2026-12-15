import {
  INSURANCE_TEXT_MAX_LENGTH,
  ISO_DAY_LENGTH,
  PERCENT_MAX,
} from '../constant';
import { EligibilityResult } from '../interface';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}/;

const text = (value: unknown): string | null =>
  typeof value === 'string' && value.trim()
    ? value.trim().slice(0, INSURANCE_TEXT_MAX_LENGTH)
    : null;

const percent = (value: unknown): number | null =>
  typeof value === 'number' && value >= 0 && value <= PERCENT_MAX
    ? Math.round(value)
    : null;

const day = (value: unknown): string | null =>
  typeof value === 'string' && DATE_PATTERN.test(value)
    ? value.slice(0, ISO_DAY_LENGTH)
    : null;

/** Reads the bridge's eligibility answer; anything odd counts as not covered. */
export const readEligibility = (body: unknown): EligibilityResult => {
  const row = (body ?? {}) as Record<string, unknown>;
  return {
    isCovered: row.covered === true,
    planName: text(row.planName),
    coverPercent: percent(row.coverPercent),
    validUntil: day(row.validUntil),
    message: text(row.message),
  };
};

/** The tracking code from the bridge's answer, or null. */
export const readTrackingCode = (body: unknown): string | null =>
  text((body as Record<string, unknown> | null)?.trackingCode);
