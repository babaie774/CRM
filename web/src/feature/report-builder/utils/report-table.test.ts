import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  cellText,
  exportTable,
  fileName,
  type CellFormat,
} from './report-table';

const format: CellFormat = {
  money: rials => `${rials / 10} T`,
  date: iso => `d:${iso}`,
  number: value => `n:${value}`,
  yes: 'Y',
  no: 'N',
  none: '-',
  list: ', ',
};

test('shows each kind of cell in its own way', () => {
  assert.equal(cellText(5000, 'money', format), '500 T');
  assert.equal(cellText('2026-12-01', 'date', format), 'd:2026-12-01');
  assert.equal(cellText(true, 'bool', format), 'Y');
  assert.equal(cellText(['vip', 'new'], 'tags', format), 'vip, new');
  assert.equal(cellText(null, 'text', format), '-');
});

test('exports raw numbers with a label row', () => {
  const rows = exportTable(
    {
      columns: [
        { key: 'status', kind: 'text' },
        { key: 'count', kind: 'number' },
      ],
      rows: [['paid', 3]],
      isTruncated: false,
    },
    key => key.toUpperCase()
  );
  assert.deepEqual(rows, [
    ['STATUS', 'COUNT'],
    ['paid', 3],
  ]);
});

test('keeps file names safe', () => {
  assert.equal(fileName('Sales: Q1/2026', 'xlsx'), 'Sales- Q1-2026.xlsx');
});

test('reads numeric strings and names stored codes', () => {
  assert.equal(cellText('5000', 'money', format), '500 T');
  assert.equal(cellText('paid', 'text', format, { paid: 'Paid' }), 'Paid');
  assert.equal(cellText('other', 'text', format, { paid: 'Paid' }), 'other');
  const rows = exportTable(
    {
      columns: [
        { key: 'status', kind: 'text' },
        { key: 'total', kind: 'money' },
      ],
      rows: [['paid', '800000']],
      isTruncated: false,
    },
    key => key,
    { status: { paid: 'Paid' } }
  );
  assert.deepEqual(rows[1], ['Paid', 800000]);
});
