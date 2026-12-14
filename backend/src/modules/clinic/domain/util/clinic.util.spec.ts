import { DepositStatus, FormFieldType, WalletEntryKind } from '../enum';

import {
  cancelOutcome,
  cleanFormData,
  invalidFormKeys,
  isLateChange,
  signedAmount,
} from './clinic.util';

const HOUR = 3_600_000;
const now = new Date('2026-12-14T10:00:00Z');
const base = {
  now,
  cancelHours: 24,
  isByClinic: false,
  depositAmount: 500,
  lateFee: 300,
};

describe('clinic util', () => {
  it('signs wallet amounts by kind', () => {
    expect(signedAmount(WalletEntryKind.CHARGE, 100)).toBe(100);
    expect(signedAmount(WalletEntryKind.DEPOSIT, -100)).toBe(100);
    expect(signedAmount(WalletEntryKind.SPEND, 100)).toBe(-100);
    expect(signedAmount(WalletEntryKind.PENALTY, 100)).toBe(-100);
    expect(signedAmount(WalletEntryKind.REFUND, 100)).toBe(-100);
    expect(signedAmount(WalletEntryKind.ADJUST, -40)).toBe(-40);
  });

  it('refunds the deposit on an early cancel', () => {
    const outcome = cancelOutcome({
      ...base,
      startsAt: new Date(now.getTime() + 48 * HOUR),
      depositStatus: DepositStatus.PAID,
    });
    expect(outcome).toEqual({
      isLate: false,
      deposit: DepositStatus.REFUNDED,
      fee: 0,
      refund: 500,
    });
  });

  it('keeps the deposit on a late cancel', () => {
    const outcome = cancelOutcome({
      ...base,
      startsAt: new Date(now.getTime() + 2 * HOUR),
      depositStatus: DepositStatus.PAID,
    });
    expect(outcome.deposit).toBe(DepositStatus.FORFEITED);
    expect(outcome.fee).toBe(0);
  });

  it('charges the fee on a late cancel without deposit', () => {
    const outcome = cancelOutcome({
      ...base,
      startsAt: new Date(now.getTime() + 2 * HOUR),
      depositStatus: DepositStatus.NONE,
    });
    expect(outcome).toMatchObject({ isLate: true, fee: 300, refund: 0 });
  });

  it('never treats a cancel by the clinic as late', () => {
    const outcome = cancelOutcome({
      ...base,
      isByClinic: true,
      startsAt: new Date(now.getTime() + HOUR),
      depositStatus: DepositStatus.PAID,
    });
    expect(outcome.isLate).toBe(false);
    expect(outcome.refund).toBe(500);
  });

  it('finds late moves', () => {
    expect(isLateChange(new Date(now.getTime() + HOUR), now, 24)).toBe(true);
    expect(isLateChange(new Date(now.getTime() + 30 * HOUR), now, 24)).toBe(
      false
    );
  });

  it('checks form data against the service form', () => {
    const fields = [
      {
        key: 'area',
        label: 'Area',
        type: FormFieldType.CHOICE,
        options: ['a', 'b'],
      },
      { key: 'units', label: 'Units', type: FormFieldType.NUMBER },
      { key: 'ok', label: 'Ok', type: FormFieldType.CHECK },
    ];
    expect(
      invalidFormKeys(fields, { area: 'c', units: 3, extra: 'x' })
    ).toEqual(['area', 'extra']);
    expect(cleanFormData(fields, { area: 'a', units: 3, ok: true })).toEqual({
      area: 'a',
      units: 3,
      ok: true,
    });
  });
});
