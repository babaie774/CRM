import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Order, OrderItem } from '../entity';
import { OrderSource, OrderStatus } from '../enum';

export interface OrderListFilter {
  status?: OrderStatus;
  contactId?: string;
  number?: number;
}

export interface FulfilledItem {
  item: OrderItem;
  order: Order;
}

export interface OrderRepositoryPort {
  findPage(filter: OrderListFilter, page: PageRequest): Promise<Page<Order>>;
  findById(id: string): Promise<Order | null>;
  findBySource(source: OrderSource, sourceId: string): Promise<Order | null>;
  findItems(orderId: string): Promise<OrderItem[]>;
  /** Lines of fulfilled orders of a contact: its active services (09.10). */
  findFulfilledItems(
    contactId: string,
    limit: number
  ): Promise<FulfilledItem[]>;
  /** New order with the next number, then its lines. */
  createWithItems(
    order: Partial<Order>,
    items: Partial<OrderItem>[]
  ): Promise<Order>;
  /** Replaces the lines of a draft. */
  saveWithItems(order: Order, items: Partial<OrderItem>[]): Promise<Order>;
  save(order: Order): Promise<Order>;
  moveContact(fromId: string, toId: string): Promise<void>;
}

export const ORDER_REPOSITORY_TOKEN = Symbol('ORDER_REPOSITORY_TOKEN');
