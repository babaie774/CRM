import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  TICKET_REPOSITORY_TOKEN,
  TicketRepositoryPort,
} from '../../domain/interface';

/** Moves the tickets of a merged contact to the surviving one. */
@Injectable()
export class TicketContactMergeListener {
  constructor(
    @Inject(TICKET_REPOSITORY_TOKEN)
    private readonly tickets: TicketRepositoryPort
  ) {}

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.tickets.moveContact(event.sourceId, event.targetId);
  }
}
