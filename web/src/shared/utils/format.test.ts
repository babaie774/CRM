import assert from 'node:assert/strict';
import { test } from 'node:test';

import { daysAgoInputDate, rialsToTomans, tomansToRials } from './format';

test('tomans and rials convert both ways', () => {
  assert.equal(tomansToRials(1_500), 15_000);
  assert.equal(rialsToTomans(15_000), 1_500);
});

test('input dates are yyyy-mm-dd', () => {
  assert.match(daysAgoInputDate(0), /^\d{4}-\d{2}-\d{2}$/);
  assert.notEqual(daysAgoInputDate(1), daysAgoInputDate(0));
});
