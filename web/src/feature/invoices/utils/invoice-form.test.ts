import assert from 'node:assert/strict';
import { test } from 'node:test';

import { emptyItem, previewTotalRials, toInvoiceInput } from './invoice-form';

const row = (values: Partial<ReturnType<typeof emptyItem>>) => ({
  ...emptyItem(1),
  ...values,
});

test('previews the total in rials with tax', () => {
  const total = previewTotalRials([
    row({
      description: 'Course',
      quantity: '2',
      unitPrice: '1,000',
      taxRate: '10',
    }),
  ]);
  assert.equal(total, 22_000);
});

test('sends prices in rials and drops empty lines', () => {
  const input = toInvoiceInput({
    kind: 'invoice',
    contactId: 'c-1',
    issueDate: '2026-12-14',
    dueDate: '',
    notes: '  ',
    items: [row({ description: ' Course ', unitPrice: '500' }), row({})],
  });
  assert.equal(input.dueDate, undefined);
  assert.equal(input.notes, undefined);
  assert.deepEqual(input.items, [
    { description: 'Course', quantity: 1, unitPrice: 5_000, taxRate: 0 },
  ]);
});
