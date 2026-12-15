import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  PRODUCT_LOOKUP_PORT,
  ProductLookupPort,
} from '@modules/catalog/use-case/port';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  INVOICE_DRAFT_PORT,
  InvoiceDraftPort,
} from '@modules/invoice/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  ORDER_AUDIT_ENTITY,
  ORDER_MESSAGES,
  ORDER_SERVICES_MAX_ROWS,
} from '../../domain/constant';
import { Order, OrderItem } from '../../domain/entity';
import { OrderSource, OrderStatus } from '../../domain/enum';
import {
  ORDER_REPOSITORY_TOKEN,
  OrderRepositoryPort,
} from '../../domain/interface';
import {
  canInvoiceOrder,
  canMoveOrder,
  orderLineTotal,
} from '../../domain/util';
import {
  ActiveServiceResponseDto,
  ChangeOrderStatusRequestDto,
  OrderDetailResponseDto,
  OrderItemRequestDto,
  OrderItemResponseDto,
  OrderListQueryRequestDto,
  OrderResponseDto,
  SaveOrderRequestDto,
} from '../dto';
import { CreatedOrder, OrderCreationPort, OrderFromDealInput } from '../port';

/** Orders: from sale to invoice to service handoff (09.08-09.10). */
@Injectable()
export class OrderService implements OrderCreationPort {
  constructor(
    @Inject(ORDER_REPOSITORY_TOKEN)
    private readonly orders: OrderRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(PRODUCT_LOOKUP_PORT) private readonly products: ProductLookupPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(INVOICE_DRAFT_PORT) private readonly invoices: InvoiceDraftPort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly context: RequestContextService,
    private readonly audit: AuditService
  ) {}

  async findPage(
    query: OrderListQueryRequestDto
  ): Promise<Page<OrderResponseDto>> {
    const page = await this.orders.findPage(query, query.toPageRequest());
    return { ...page, items: await this.toResponses(page.items) };
  }

  async getOne(id: string): Promise<OrderDetailResponseDto> {
    const order = await this.getById(id);
    const [response] = await this.toResponses([order]);
    const items = await this.orders.findItems(id);
    return {
      ...response,
      items: items.map(item => OrderItemResponseDto.fromEntity(item)),
    };
  }

  async create(input: SaveOrderRequestDto): Promise<OrderDetailResponseDto> {
    await this.checkParties(input);
    const items = await this.buildItems(input.items);
    const order = await this.orders.createWithItems(
      {
        ...this.header(input),
        total: sumOf(items),
        status: OrderStatus.DRAFT,
        sourceType: OrderSource.MANUAL,
        ownerUserId: this.context.getUserId(),
      },
      items
    );
    await this.record(order.id, AuditAction.CREATE);
    return this.getOne(order.id);
  }

  async update(
    id: string,
    input: SaveOrderRequestDto
  ): Promise<OrderDetailResponseDto> {
    const order = await this.getById(id);
    if (order.status !== OrderStatus.DRAFT) {
      throw AppException.badRequest(ORDER_MESSAGES.ONLY_DRAFT_EDITABLE);
    }
    await this.checkParties(input);
    const items = await this.buildItems(input.items);
    Object.assign(order, this.header(input), { total: sumOf(items) });
    await this.orders.saveWithItems(order, items);
    await this.record(id, AuditAction.UPDATE);
    return this.getOne(id);
  }

  async changeStatus(
    id: string,
    input: ChangeOrderStatusRequestDto
  ): Promise<OrderDetailResponseDto> {
    const order = await this.getById(id);
    if (!canMoveOrder(order.status, input.status)) {
      throw AppException.badRequest(ORDER_MESSAGES.MOVE_NOT_ALLOWED);
    }
    const reason = input.reason?.trim();
    if (input.status === OrderStatus.CANCELLED && !reason) {
      throw AppException.badRequest(ORDER_MESSAGES.CANCEL_REASON_REQUIRED);
    }
    const now = new Date();
    order.status = input.status;
    if (input.status === OrderStatus.CONFIRMED) order.confirmedAt = now;
    if (input.status === OrderStatus.FULFILLED) order.fulfilledAt = now;
    if (input.status === OrderStatus.CANCELLED) {
      order.cancelledAt = now;
      order.cancelReason = reason ?? null;
    }
    await this.orders.save(order);
    await this.record(id, AuditAction.UPDATE);
    if (input.status === OrderStatus.CONFIRMED) await this.notifyHandoff(order);
    return this.getOne(id);
  }

  /** A draft invoice with the order's lines, once per order (09.09). */
  async createInvoice(id: string): Promise<OrderDetailResponseDto> {
    const order = await this.getById(id);
    if (order.invoiceId) {
      throw AppException.conflict(ORDER_MESSAGES.ALREADY_INVOICED);
    }
    if (!canInvoiceOrder(order.status)) {
      throw AppException.badRequest(ORDER_MESSAGES.NOT_INVOICEABLE);
    }
    const items = await this.orders.findItems(id);
    const invoice = await this.invoices.createDraftInvoice({
      contactId: order.contactId,
      notes: order.notes,
      lines: items.map(item => ({
        productId: item.productId,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    });
    order.invoiceId = invoice.id;
    await this.orders.save(order);
    return this.getOne(id);
  }

  /** Lines of fulfilled orders: what the customer bought and now receives (09.10). */
  async findServices(contactId: string): Promise<ActiveServiceResponseDto[]> {
    const rows = await this.orders.findFulfilledItems(
      contactId,
      ORDER_SERVICES_MAX_ROWS
    );
    return rows.map(({ item, order }) => ({
      orderId: order.id,
      orderNumber: order.number,
      productId: item.productId,
      description: item.description,
      quantity: item.quantity,
      fulfilledAt: (order.fulfilledAt ?? order.updatedAt).toISOString(),
      handoffUserId: order.handoffUserId,
    }));
  }

  async createFromDeal(input: OrderFromDealInput): Promise<CreatedOrder> {
    const existing = await this.orders.findBySource(
      OrderSource.DEAL,
      input.dealId
    );
    if (existing) return { id: existing.id, number: existing.number };
    const unitPrice = input.value ?? 0;
    const order = await this.orders.createWithItems(
      {
        contactId: input.contactId,
        status: OrderStatus.DRAFT,
        sourceType: OrderSource.DEAL,
        sourceId: input.dealId,
        total: unitPrice,
        notes: null,
        handoffUserId: null,
        ownerUserId: this.context.getUserId(),
      },
      [
        {
          productId: null,
          description: input.title,
          quantity: 1,
          unitPrice,
          lineTotal: unitPrice,
        },
      ]
    );
    await this.record(order.id, AuditAction.CREATE);
    return { id: order.id, number: order.number };
  }

  private async getById(id: string): Promise<Order> {
    const order = await this.orders.findById(id);
    if (!order) throw AppException.notFound(ORDER_MESSAGES.NOT_FOUND);
    return order;
  }

  private header(input: SaveOrderRequestDto): Partial<Order> {
    return {
      contactId: input.contactId,
      handoffUserId: input.handoffUserId ?? null,
      notes: input.notes?.trim() || null,
    };
  }

  private async checkParties(input: SaveOrderRequestDto): Promise<void> {
    if (!(await this.contacts.exists(input.contactId))) {
      throw AppException.notFound(ORDER_MESSAGES.CONTACT_NOT_FOUND);
    }
    if (
      input.handoffUserId &&
      !(await this.users.isActiveMember(input.handoffUserId))
    ) {
      throw AppException.badRequest(ORDER_MESSAGES.HANDOFF_INVALID);
    }
  }

  private async buildItems(
    inputs: OrderItemRequestDto[]
  ): Promise<Partial<OrderItem>[]> {
    const ids = inputs
      .map(input => input.productId)
      .filter((id): id is string => Boolean(id));
    const products = await this.products.findSnapshots(ids);
    return inputs.map(input => {
      const product = input.productId
        ? products.get(input.productId)
        : undefined;
      if (input.productId && !product) {
        throw AppException.notFound(ORDER_MESSAGES.PRODUCT_NOT_FOUND);
      }
      const description = input.description?.trim() || product?.name;
      if (!description) {
        throw AppException.badRequest(ORDER_MESSAGES.ITEMS_REQUIRED);
      }
      const unitPrice = input.unitPrice ?? product?.unitPrice ?? 0;
      return {
        productId: input.productId ?? null,
        description,
        quantity: input.quantity,
        unitPrice,
        lineTotal: orderLineTotal(input.quantity, unitPrice),
      };
    });
  }

  private async notifyHandoff(order: Order): Promise<void> {
    if (!order.handoffUserId) return;
    await this.notifier.notify({
      userIds: [order.handoffUserId],
      title: ORDER_MESSAGES.HANDOFF_TITLE,
      body: `#${order.number}`,
      link: `/orders/${order.id}`,
    });
  }

  private record(id: string, action: AuditAction): Promise<void> {
    return this.audit.recordEvent({
      entityType: ORDER_AUDIT_ENTITY,
      entityId: id,
      action,
    });
  }

  private async toResponses(orders: Order[]): Promise<OrderResponseDto[]> {
    const [contacts, users] = await Promise.all([
      this.contacts.findNames(orders.map(order => order.contactId)),
      this.users.findNames(orders.map(order => order.handoffUserId ?? '')),
    ]);
    return orders.map(order =>
      OrderResponseDto.fromEntity(order, {
        contact: contacts.get(order.contactId) ?? null,
        handoff: order.handoffUserId
          ? (users.get(order.handoffUserId) ?? null)
          : null,
      })
    );
  }
}

const sumOf = (items: Partial<OrderItem>[]): number =>
  items.reduce((total, item) => total + (item.lineTotal ?? 0), 0);
