import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  emptyItem,
  itemFromPrice,
  previewTotalRials,
  toInvoiceInput,
} from './invoice-form';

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
    {
      description: 'Course',
      quantity: 1,
      unitPrice: 5_000,
      discountAmount: 0,
      taxRate: 0,
    },
  ]);
});

test('takes the line discount off before tax', () => {
  const total = previewTotalRials([
    row({
      description: 'A',
      unitPrice: '1,000',
      discount: '100',
      taxRate: '10',
    }),
  ]);
  assert.equal(total, 9_900);
});

test('fills a line from the customer price and keeps the product id', () => {
  const item = itemFromPrice(3, {
    productId: 'p-1',
    name: 'Box',
    unitPrice: 80_000,
    basePrice: 100_000,
    taxRate: 9,
    unit: null,
    priceListName: 'VIP',
    priceValidUntil: null,
    isPriceExpired: false,
  });
  assert.equal(item.unitPrice, '8000');
  const input = toInvoiceInput({
    kind: 'invoice',
    contactId: 'c-1',
    issueDate: '2026-12-14',
    dueDate: '',
    notes: '',
    items: [item],
  });
  assert.equal(input.items[0]?.productId, 'p-1');
  assert.equal(input.items[0]?.unitPrice, 80_000);
});
