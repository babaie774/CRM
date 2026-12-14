import {
  ImportField,
  ImportFieldKind,
} from '@modules/base/data-import/domain/interface';

import { ImportMoneyUnit, ImportProblem } from '../enum';

import { autoMap, normalizeHeader, readCell } from './import-cell.util';
import { jalaliToGregorian } from './jalali.util';

const field = (
  kind: ImportFieldKind,
  isRequired = false,
  key = 'value'
): ImportField => ({ key, kind, isRequired, aliases: [] });

const PERSIAN = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  timeZone: 'UTC',
});

describe('jalaliToGregorian', () => {
  it('matches known dates', () => {
    expect(jalaliToGregorian(1403, 1, 1)).toBe('2024-03-20');
    expect(jalaliToGregorian(1402, 12, 29)).toBe('2024-03-19');
    expect(jalaliToGregorian(1399, 12, 30)).toBe('2021-03-20');
    expect(jalaliToGregorian(1404, 7, 1)).toBe('2025-09-23');
  });

  it('agrees with the platform calendar on every day of several years', () => {
    for (let year = 1398; year <= 1406; year += 1) {
      for (let month = 1; month <= 12; month += 1) {
        for (let day = 1; day <= 29; day += 1) {
          const iso = jalaliToGregorian(year, month, day);
          expect(PERSIAN.format(new Date(`${iso}T12:00:00Z`))).toBe(
            `${month}/${day}/${year} AP`
          );
        }
      }
    }
  });
});

describe('readCell', () => {
  const toman = ImportMoneyUnit.TOMAN;

  it('reads Iranian mobiles in any spelling', () => {
    const phone = field(ImportFieldKind.PHONE);
    expect(readCell(phone, '۰۹۱۲ ۳۴۵ ۶۷۸۹', toman)).toEqual({
      value: '09123456789',
    });
    expect(readCell(phone, '9123456789', toman)).toEqual({
      value: '09123456789',
    });
    expect(readCell(phone, '+98 912 345 6789', toman)).toEqual({
      value: '09123456789',
    });
    expect(readCell(phone, 'abc', toman)).toEqual({
      problem: ImportProblem.PHONE,
    });
  });

  it('reads Solar Hijri and Gregorian dates', () => {
    const date = field(ImportFieldKind.DATE);
    expect(readCell(date, '۱۴۰۳/۰۱/۰۱', toman)).toEqual({
      value: '2024-03-20',
    });
    expect(readCell(date, '1403-1-1 10:30', toman)).toEqual({
      value: '2024-03-20',
    });
    expect(readCell(date, '2024-03-20', toman)).toEqual({
      value: '2024-03-20',
    });
    expect(readCell(date, '1403/13/01', toman)).toEqual({
      problem: ImportProblem.DATE,
    });
    expect(readCell(date, 'yesterday', toman)).toEqual({
      problem: ImportProblem.DATE,
    });
  });

  it('reads amounts with separators and turns rials into tomans', () => {
    const money = field(ImportFieldKind.MONEY);
    expect(readCell(money, '۱٬۲۵۰٬۰۰۰', toman)).toEqual({ value: '1250000' });
    expect(readCell(money, '1,250,000', ImportMoneyUnit.RIAL)).toEqual({
      value: '125000',
    });
    expect(readCell(money, '-5', toman)).toEqual({
      problem: ImportProblem.NUMBER,
    });
    expect(readCell(money, 'ten', toman)).toEqual({
      problem: ImportProblem.NUMBER,
    });
  });

  it('checks required cells and emails', () => {
    expect(readCell(field(ImportFieldKind.TEXT, true), '  ', toman)).toEqual({
      problem: ImportProblem.REQUIRED,
    });
    expect(readCell(field(ImportFieldKind.TEXT), '', toman)).toEqual({
      value: null,
    });
    expect(readCell(field(ImportFieldKind.EMAIL), 'A@B.ir ', toman)).toEqual({
      value: 'a@b.ir',
    });
    expect(readCell(field(ImportFieldKind.EMAIL), 'a@b', toman)).toEqual({
      problem: ImportProblem.EMAIL,
    });
  });
});

describe('autoMap', () => {
  it('matches columns by name once each, ignoring spacing and letter forms', () => {
    const fields: ImportField[] = [
      {
        key: 'name',
        kind: ImportFieldKind.TEXT,
        isRequired: false,
        aliases: ['نام و نام خانوادگی'],
      },
      {
        key: 'firstName',
        kind: ImportFieldKind.TEXT,
        isRequired: false,
        aliases: ['نام'],
      },
      {
        key: 'phone',
        kind: ImportFieldKind.PHONE,
        isRequired: false,
        aliases: ['تلفن همراه', 'موبایل'],
      },
      {
        key: 'city',
        kind: ImportFieldKind.TEXT,
        isRequired: false,
        aliases: ['شهر'],
      },
    ];
    expect(autoMap(['موبایل', 'نام‌ونام خانوادگي', 'Email'], fields)).toEqual({
      name: 1,
      firstName: null,
      phone: 0,
      city: null,
    });
  });

  it('normalizes headers', () => {
    expect(normalizeHeader(' Full_Name: ')).toBe('fullname');
    expect(normalizeHeader('شماره‌ موبايل')).toBe('شمارهموبایل');
  });
});
