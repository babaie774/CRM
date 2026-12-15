import { rialsToTomans, tomansToRials } from '@/shared/utils/format';

import type { OrderDetail } from '../hooks/types';

export interface OrderItemRow {
  key: number;
  productId?: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

const toNumber = (text: string): number =>
  Number(text.replace(/[^\d.]/g, '')) || 0;

export const emptyOrderItem = (key: number): OrderItemRow => ({
  key,
  description: '',
  quantity: '1',
  unitPrice: '',
});

export const rowsFromOrder = (order: OrderDetail): OrderItemRow[] =>
  order.items.map((item, index) => ({
    key: index + 1,
    productId: item.productId ?? undefined,
    description: item.description,
    quantity: String(item.quantity),
    unitPrice: String(rialsToTomans(item.unitPrice)),
  }));

export const orderTotalRials = (rows: OrderItemRow[]): number =>
  rows.reduce(
    (sum, row) =>
      sum + tomansToRials(toNumber(row.unitPrice)) * toNumber(row.quantity),
    0
  );

export const toOrderItems = (rows: OrderItemRow[]) =>
  rows
    .filter(row => row.description.trim())
    .map(row => ({
      productId: row.productId,
      description: row.description.trim(),
      quantity: toNumber(row.quantity),
      unitPrice: tomansToRials(toNumber(row.unitPrice)),
    }));
