import { OrderStatus } from '../enum';

const MOVES: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.DRAFT]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.FULFILLED, OrderStatus.CANCELLED],
  [OrderStatus.FULFILLED]: [],
  [OrderStatus.CANCELLED]: [],
};

export const canMoveOrder = (from: OrderStatus, to: OrderStatus): boolean =>
  MOVES[from].includes(to);

export const canInvoiceOrder = (status: OrderStatus): boolean =>
  status === OrderStatus.CONFIRMED || status === OrderStatus.FULFILLED;

/** Rials, rounded to whole rials. */
export const orderLineTotal = (quantity: number, unitPrice: number): number =>
  Math.round(quantity * unitPrice);
