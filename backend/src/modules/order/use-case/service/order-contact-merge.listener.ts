import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  ORDER_REPOSITORY_TOKEN,
  OrderRepositoryPort,
} from '../../domain/interface';

/** Orders follow a merged contact. */
@Injectable()
export class OrderContactMergeListener {
  constructor(
    @Inject(ORDER_REPOSITORY_TOKEN) private readonly orders: OrderRepositoryPort
  ) {}

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.orders.moveContact(event.sourceId, event.targetId);
  }
}
