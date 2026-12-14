import { AccessSection } from '@modules/base/auth/domain/enum';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Repository } from 'typeorm';

import { ORDER_SEQUENCE } from '../../domain/constant';
import { Order, OrderItem } from '../../domain/entity';
import { OrderSource, OrderStatus } from '../../domain/enum';
import {
  FulfilledItem,
  OrderListFilter,
  OrderRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class OrderRepository implements OrderRepositoryPort {
  private readonly orders: TenantScopedRepository<Order>;
  private readonly items: TenantScopedRepository<OrderItem>;

  constructor(
    @InjectRepository(Order) orderOrm: Repository<Order>,
    @InjectRepository(OrderItem) itemOrm: Repository<OrderItem>,
    context: RequestContextService
  ) {
    this.orders = new TenantScopedRepository(orderOrm, context, {
      ownerField: 'ownerUserId',
      section: AccessSection.ORDERS,
    });
    this.items = new TenantScopedRepository(itemOrm, context);
  }

  findPage(filter: OrderListFilter, page: PageRequest): Promise<Page<Order>> {
    const where: FindOptionsWhere<Order> = {};
    if (filter.status) where.status = filter.status;
    if (filter.contactId) where.contactId = filter.contactId;
    if (filter.number) where.number = filter.number;
    return this.orders.findPage(where, page, { number: 'DESC' });
  }

  findById(id: string): Promise<Order | null> {
    return this.orders.findById(id);
  }

  findBySource(source: OrderSource, sourceId: string): Promise<Order | null> {
    return this.orders.orm.findOne({
      where: this.orders.scopedWhere({ sourceType: source, sourceId }),
    });
  }

  findItems(orderId: string): Promise<OrderItem[]> {
    return this.items.orm.find({
      where: this.items.scopedWhere({ orderId }),
      order: { position: 'ASC' },
    });
  }

  async findFulfilledItems(
    contactId: string,
    limit: number
  ): Promise<FulfilledItem[]> {
    const orders = await this.orders.orm.find({
      where: this.orders.scopedWhere({
        contactId,
        status: OrderStatus.FULFILLED,
      }),
      order: { fulfilledAt: 'DESC' },
      take: limit,
    });
    if (!orders.length) return [];
    const byId = new Map(orders.map(order => [order.id, order]));
    const items = await this.items.orm.find({
      where: this.items.scopedWhere({ orderId: In([...byId.keys()]) }),
      order: { position: 'ASC' },
      take: limit,
    });
    return items.map(item => ({
      item,
      order: byId.get(item.orderId) as Order,
    }));
  }

  async createWithItems(
    values: Partial<Order>,
    items: Partial<OrderItem>[]
  ): Promise<Order> {
    const order = await this.orders.createNumbered(values, ORDER_SEQUENCE);
    await this.insertItems(order, items);
    return order;
  }

  async saveWithItems(
    order: Order,
    items: Partial<OrderItem>[]
  ): Promise<Order> {
    const saved = await this.orders.save(order);
    await this.items.orm.delete({
      tenantId: order.tenantId,
      orderId: order.id,
    });
    await this.insertItems(saved, items);
    return saved;
  }

  save(order: Order): Promise<Order> {
    return this.orders.save(order);
  }

  moveContact(fromId: string, toId: string): Promise<void> {
    return this.orders.moveContact(fromId, toId);
  }

  private async insertItems(
    order: Order,
    items: Partial<OrderItem>[]
  ): Promise<void> {
    await this.items.orm.insert(
      items.map((item, position) => ({
        ...item,
        tenantId: order.tenantId,
        orderId: order.id,
        position,
      }))
    );
  }
}
