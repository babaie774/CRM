import { TrashRegistryService } from '@modules/base/trash/use-case/service';
import {
  CONTACT_DELETED_EVENT,
  CONTACT_RESTORED_EVENT,
  ContactBinnedEvent,
} from '@modules/contact/domain/event';

import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

const CONTACT_TYPE = 'contact';

/** A contact's notes, tasks, files and appointments follow it in and out of the bin. */
@Injectable()
export class TrashContactListener {
  constructor(private readonly registry: TrashRegistryService) {}

  @OnEvent(CONTACT_DELETED_EVENT, { async: true, promisify: true })
  onContactDeleted(event: ContactBinnedEvent): Promise<void> {
    return this.follow(event, true);
  }

  @OnEvent(CONTACT_RESTORED_EVENT, { async: true, promisify: true })
  onContactRestored(event: ContactBinnedEvent): Promise<void> {
    return this.follow(event, false);
  }

  private follow(event: ContactBinnedEvent, isBinned: boolean): Promise<void> {
    return this.registry.followParent({
      parentType: CONTACT_TYPE,
      parentId: event.contactId,
      deletedAt: event.deletedAt,
      isBinned,
    });
  }
}
