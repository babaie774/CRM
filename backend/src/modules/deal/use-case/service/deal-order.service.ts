import { AppException } from '@modules/base/error-monitoring/domain/exception';
import {
  CreatedOrder,
  ORDER_CREATION_PORT,
  OrderCreationPort,
} from '@modules/order/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { DEAL_MESSAGES } from '../../domain/constant';
import { DealStatus } from '../../domain/enum';

import { DealService } from './deal.service';

/** A won deal becomes an order in the core (09.08). */
@Injectable()
export class DealOrderService {
  constructor(
    private readonly deals: DealService,
    @Inject(ORDER_CREATION_PORT) private readonly orders: OrderCreationPort
  ) {}

  async toOrder(id: string): Promise<CreatedOrder> {
    const deal = await this.deals.getById(id);
    if (deal.status !== DealStatus.WON) {
      throw AppException.badRequest(DEAL_MESSAGES.NOT_WON);
    }
    return this.orders.createFromDeal({
      dealId: deal.id,
      contactId: deal.contactId,
      title: deal.title,
      value: deal.value,
    });
  }
}
