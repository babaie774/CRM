import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  ACTIVITY_REPOSITORY_TOKEN,
  ActivityRepositoryPort,
} from '../../domain/interface';

/** Timeline entries follow a merged contact. */
@Injectable()
export class ActivityContactMergeListener {
  constructor(
    @Inject(ACTIVITY_REPOSITORY_TOKEN)
    private readonly activities: ActivityRepositoryPort
  ) {}

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.activities.moveContact(event.sourceId, event.targetId);
  }
}
