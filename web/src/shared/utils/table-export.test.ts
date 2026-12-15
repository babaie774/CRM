import assert from 'node:assert/strict';
import { test } from 'node:test';

import { toCsv, toXlsx } from './table-export';
import { parseXlsx } from './xlsx';

test('quotes CSV cells that hold commas, quotes or new lines', () => {
  const csv = toCsv([
    ['name', 'note'],
    ['Ali, Reza', 'said "hi"'],
    ['Sara', null],
  ]);
  assert.equal(csv, '﻿name,note\r\n"Ali, Reza","said ""hi"""\r\nSara,');
});

test('writes an XLSX file that the reader opens again', async () => {
  const bytes = toXlsx('گزارش', [
    ['نام', 'مبلغ'],
    ['سارا <و> علی', 1200],
    ['', 3.5],
  ]);
  const rows = await parseXlsx(new Uint8Array(bytes).buffer);
  assert.deepEqual(rows, [
    ['نام', 'مبلغ'],
    ['سارا <و> علی', '1200'],
    ['', '3.5'],
  ]);
});
