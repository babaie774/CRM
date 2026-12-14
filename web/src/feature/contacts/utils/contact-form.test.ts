import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  EMPTY_CONTACT_FORM,
  toContactForm,
  toContactInput,
} from './contact-form';

test('splits lists on English and Persian commas and trims text', () => {
  const input = toContactInput({
    ...EMPTY_CONTACT_FORM,
    name: ' Sara ',
    phones: '09121112233، 09124445566,',
    tags: 'vip ,  ',
    city: '  ',
  });
  assert.equal(input.name, 'Sara');
  assert.deepEqual(input.phones, ['09121112233', '09124445566']);
  assert.deepEqual(input.tags, ['vip']);
  assert.equal(input.city, undefined);
});

test('a saved contact goes back into the form unchanged', () => {
  const form = toContactForm({
    type: 'person',
    name: 'Sara',
    phones: ['0912', '0913'],
    emails: [],
    city: null,
    source: 'web',
    lifecycleStage: 'lead',
    tags: ['vip'],
    description: null,
  });
  assert.deepEqual(toContactInput(form).phones, ['0912', '0913']);
  assert.equal(form.city, '');
});
