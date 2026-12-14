import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { ATTACHMENT_CONTACT_RECORD } from '../../domain/constant';
import {
  ATTACHMENT_REPOSITORY_TOKEN,
  AttachmentRepositoryPort,
} from '../../domain/interface';

/** Files on a merged contact move to the contact that stays. */
@Injectable()
export class AttachmentContactMergeListener {
  constructor(
    @Inject(ATTACHMENT_REPOSITORY_TOKEN)
    private readonly attachments: AttachmentRepositoryPort
  ) {}

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.attachments.moveRecord(
      ATTACHMENT_CONTACT_RECORD,
      event.sourceId,
      event.targetId
    );
  }
}
