import assert from 'node:assert/strict';
import { test } from 'node:test';

import { autoMap, chunks } from './import-file';

const field = (key: string, aliases: string[]) => ({
  key,
  kind: 'text' as const,
  isRequired: false,
  aliases,
});

test('columns match by known names, Arabic letters and spaces aside', () => {
  const mapping = autoMap(
    ['نام و نام خانوادگي', 'تلفن همراه', 'Email'],
    [
      field('name', ['نام و نام خانوادگی']),
      field('phone', ['موبایل', 'تلفن همراه']),
      field('email', ['ایمیل']),
      field('city', ['شهر']),
    ]
  );
  assert.deepEqual(mapping, { name: 0, phone: 1, email: 2, city: null });
});

test('a column feeds only one field', () => {
  const mapping = autoMap(
    ['نام'],
    [field('name', ['نام']), field('firstName', ['نام'])]
  );
  assert.deepEqual(mapping, { name: 0, firstName: null });
});

test('rows go in parts', () => {
  assert.deepEqual(chunks([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
});
