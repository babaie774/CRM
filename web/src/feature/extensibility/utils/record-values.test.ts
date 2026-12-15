import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { ObjectField } from '../hooks/types';

import { readFormValues, splitList } from './record-values';

const field = (key: string, type: ObjectField['type']): ObjectField => ({
  key,
  label: key,
  type,
  options: [],
  isRequired: false,
  isPortalVisible: false,
});

test('reads typed values from the record form', () => {
  const form = new FormData();
  form.set('field:age', ' 42 ');
  form.set('field:isVip', 'on');
  form.set('field:note', '   ');
  const values = readFormValues(
    [
      field('age', 'number'),
      field('isVip', 'boolean'),
      field('isPaid', 'boolean'),
      field('note', 'text'),
    ],
    form
  );
  assert.deepEqual(values, { age: 42, isVip: true, isPaid: false, note: null });
});

test('splits option lists on either comma', () => {
  assert.deepEqual(splitList('a، b ,,c'), ['a', 'b', 'c']);
});
