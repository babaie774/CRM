import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseCsv } from './csv';

test('reads quoted cells, doubled quotes and Windows line ends', () => {
  const rows = parseCsv('name,phone\r\n"Ali, Jr",0912\r\n"say ""hi""",0913\n');
  assert.deepEqual(rows, [
    ['name', 'phone'],
    ['Ali, Jr', '0912'],
    ['say "hi"', '0913'],
  ]);
});

test('picks semicolon when the header uses it and skips blank lines', () => {
  const rows = parseCsv('﻿name;phone\n\nSara;0914');
  assert.deepEqual(rows, [
    ['name', 'phone'],
    ['Sara', '0914'],
  ]);
});
