import {
  ACTIVITY_LOGGED_EVENT,
  ActivityLoggedEvent,
} from '@modules/activity/domain/event';
import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { LEAD_RELATED_TYPE } from '../../domain/constant';
import { LeadStatus } from '../../domain/enum';
import {
  LEAD_REPOSITORY_TOKEN,
  LeadRepositoryPort,
} from '../../domain/interface';

/**
 * The first logged call or message on a lead is its first response (03.06):
 * a waiting lead moves to "responded". Merged contacts take their leads along.
 */
@Injectable()
export class LeadActivityListener {
  constructor(
    @Inject(LEAD_REPOSITORY_TOKEN) private readonly leads: LeadRepositoryPort
  ) {}

  @OnEvent(ACTIVITY_LOGGED_EVENT, { async: true, promisify: true })
  async onActivityLogged(event: ActivityLoggedEvent): Promise<void> {
    if (event.relatedType !== LEAD_RELATED_TYPE || !event.relatedId) return;
    const lead = await this.leads.findByIdTenantWide(event.relatedId);
    if (!lead || lead.firstResponseAt) return;
    lead.firstResponseAt = event.occurredAt;
    if (
      lead.status === LeadStatus.NEW ||
      lead.status === LeadStatus.AWAITING_CALL
    ) {
      lead.status = LeadStatus.RESPONDED;
    }
    await this.leads.save(lead);
  }

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.leads.moveContact(event.sourceId, event.targetId);
  }
}
