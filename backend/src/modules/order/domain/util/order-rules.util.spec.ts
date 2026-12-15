import { OrderStatus } from '../enum';

import {
  canInvoiceOrder,
  canMoveOrder,
  orderLineTotal,
} from './order-rules.util';

describe('order rules', () => {
  it('moves forward only', () => {
    expect(canMoveOrder(OrderStatus.DRAFT, OrderStatus.CONFIRMED)).toBe(true);
    expect(canMoveOrder(OrderStatus.DRAFT, OrderStatus.FULFILLED)).toBe(false);
    expect(canMoveOrder(OrderStatus.CONFIRMED, OrderStatus.FULFILLED)).toBe(
      true
    );
    expect(canMoveOrder(OrderStatus.FULFILLED, OrderStatus.CANCELLED)).toBe(
      false
    );
  });

  it('invoices confirmed or fulfilled orders only', () => {
    expect(canInvoiceOrder(OrderStatus.DRAFT)).toBe(false);
    expect(canInvoiceOrder(OrderStatus.CONFIRMED)).toBe(true);
  });

  it('rounds line totals to whole rials', () => {
    expect(orderLineTotal(1.5, 333)).toBe(500);
  });
});
