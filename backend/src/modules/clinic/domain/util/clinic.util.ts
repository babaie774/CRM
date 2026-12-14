import { DAY_LENGTH, MS_IN_HOUR } from '../constant/clinic.constants';
import { DepositStatus, FormFieldType, WalletEntryKind } from '../enum';
import { FormData, FormField } from '../interface/clinic.types';

/** YYYY-MM-DD of a moment in UTC. */
export const toDay = (at: Date): string =>
  at.toISOString().slice(0, DAY_LENGTH);

/** Credit kinds add to the wallet; the rest take from it. */
const CREDIT_KINDS = new Set([WalletEntryKind.CHARGE, WalletEntryKind.DEPOSIT]);

/** The signed wallet amount of a positive entry of this kind. */
export function signedAmount(kind: WalletEntryKind, amount: number): number {
  if (kind === WalletEntryKind.ADJUST) return amount;
  return CREDIT_KINDS.has(kind) ? Math.abs(amount) : -Math.abs(amount);
}

export interface CancelOutcome {
  isLate: boolean;
  deposit: DepositStatus;
  /** Rials of the late fee to take from the wallet (when no deposit covers it). */
  fee: number;
  /** Rials of the deposit to put back as wallet credit. */
  refund: number;
}

export interface CancelFacts {
  startsAt: Date;
  now: Date;
  cancelHours: number;
  isByClinic: boolean;
  depositStatus: DepositStatus;
  depositAmount: number;
  lateFee: number;
}

/**
 * Cancel rule (25.12): before the window the deposit comes back as credit;
 * inside it the deposit is kept, or the fee is charged when there is none.
 * A cancel by the clinic is never late.
 */
export function cancelOutcome(facts: CancelFacts): CancelOutcome {
  const hoursLeft =
    (facts.startsAt.getTime() - facts.now.getTime()) / MS_IN_HOUR;
  const isLate = !facts.isByClinic && hoursLeft < facts.cancelHours;
  const hasDeposit = facts.depositStatus === DepositStatus.PAID;
  if (!isLate) {
    return {
      isLate,
      deposit: hasDeposit ? DepositStatus.REFUNDED : facts.depositStatus,
      fee: 0,
      refund: hasDeposit ? facts.depositAmount : 0,
    };
  }
  return {
    isLate,
    deposit: hasDeposit ? DepositStatus.FORFEITED : facts.depositStatus,
    fee: hasDeposit ? 0 : facts.lateFee,
    refund: 0,
  };
}

/** A move inside the cancel window counts as late unless the clinic asks for it. */
export const isLateChange = (
  startsAt: Date,
  now: Date,
  cancelHours: number
): boolean => (startsAt.getTime() - now.getTime()) / MS_IN_HOUR < cancelHours;

const fits = (field: FormField, value: unknown): boolean => {
  switch (field.type) {
    case FormFieldType.NUMBER:
      return typeof value === 'number' && Number.isFinite(value);
    case FormFieldType.CHECK:
      return typeof value === 'boolean';
    case FormFieldType.CHOICE:
      return typeof value === 'string' && (field.options ?? []).includes(value);
    default:
      return typeof value === 'string';
  }
};

/** Keeps only the service's own fields with a value of the right type. */
export function cleanFormData(fields: FormField[], data: FormData): FormData {
  const clean: FormData = {};
  for (const field of fields) {
    const value = data[field.key];
    if (value !== undefined && fits(field, value)) clean[field.key] = value;
  }
  return clean;
}

/** The fields given that are not on the form or have the wrong type. */
export function invalidFormKeys(fields: FormField[], data: FormData): string[] {
  const byKey = new Map(fields.map(field => [field.key, field]));
  return Object.entries(data)
    .filter(([key, value]) => {
      const field = byKey.get(key);
      return !field || !fits(field, value);
    })
    .map(([key]) => key);
}
