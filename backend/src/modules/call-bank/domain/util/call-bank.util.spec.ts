import { BankRecordStatus, CallListKind } from '../enum';

import {
  cleanPhone,
  defaultCodes,
  missingFields,
  outcomeState,
  toImportRow,
} from './call-bank.util';

const code = (effect: Record<string, unknown>) => ({
  key: 'k',
  label: 'k',
  isClosing: false,
  isToSales: false,
  isDoNotContact: false,
  retryInHours: null,
  taskInDays: null,
  ...effect,
});

describe('cleanPhone', () => {
  it('normalises Iranian numbers and drops junk', () => {
    expect(cleanPhone('+98 912 345 6789')).toBe('09123456789');
    expect(cleanPhone('۰۹۱۲۳۴۵۶۷۸۹')).toBe('09123456789');
    expect(cleanPhone('12345')).toBeNull();
    expect(cleanPhone('')).toBeNull();
  });
});

describe('toImportRow', () => {
  const fields = [{ key: 'grade', label: 'Grade', isRequired: true }];
  it('keeps only known fields and a separate parent phone', () => {
    const row = toImportRow(
      {
        phone: '989121111111',
        name: ' Ali ',
        parentPhone: '09351111111',
        data: { grade: ' 11 ', other: 'x' },
      },
      fields
    );
    expect(row).toEqual({
      phone: '09121111111',
      name: 'Ali',
      parentPhone: '09351111111',
      city: null,
      data: { grade: '11' },
    });
  });
  it('rejects a row without a usable phone', () => {
    expect(toImportRow({ phone: 'abc' }, fields)).toBeNull();
  });
});

describe('missingFields', () => {
  const fields = [
    { key: 'grade', label: 'Grade', isRequired: true },
    { key: 'note', label: 'Note', isRequired: false },
  ];
  it('gates raw data only', () => {
    expect(missingFields(CallListKind.RAW, fields, {})).toHaveLength(1);
    expect(missingFields(CallListKind.RAW, fields, { grade: '11' })).toEqual(
      []
    );
    expect(missingFields(CallListKind.WARM, fields, {})).toEqual([]);
  });
});

describe('outcomeState', () => {
  const now = new Date('2026-12-14T10:00:00Z');
  it('maps each effect to a status', () => {
    expect(outcomeState(code({ isDoNotContact: true }), now).status).toBe(
      BankRecordStatus.DNC
    );
    expect(outcomeState(code({ isToSales: true }), now).status).toBe(
      BankRecordStatus.SALES
    );
    expect(outcomeState(code({ isClosing: true }), now).status).toBe(
      BankRecordStatus.CLOSED
    );
    expect(outcomeState(code({}), now).status).toBe(BankRecordStatus.CALLED);
  });
  it('puts a retry back in the queue later', () => {
    const state = outcomeState(code({ retryInHours: 2 }), now);
    expect(state.status).toBe(BankRecordStatus.ACTIVE);
    expect(state.nextCallAt?.toISOString()).toBe('2026-12-14T12:00:00.000Z');
  });
});

describe('defaultCodes', () => {
  it('always has a sales and a do-not-contact code', () => {
    const codes = defaultCodes(CallListKind.RAW);
    expect(codes.some(item => item.isToSales)).toBe(true);
    expect(codes.some(item => item.isDoNotContact)).toBe(true);
  });
});
