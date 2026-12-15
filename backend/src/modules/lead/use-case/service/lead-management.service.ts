import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { LEAD_BATCH_SIZE, LEAD_MESSAGES } from '../../domain/constant';
import { Lead } from '../../domain/entity';
import { LeadChannel, LeadHistoryKind, LeadStatus } from '../../domain/enum';
import {
  LEAD_REPOSITORY_TOKEN,
  LeadCampaignCounts,
  LeadDetails,
  LeadReferrerCount,
  LeadRepositoryPort,
} from '../../domain/interface';
import { CreateLeadRequestDto } from '../dto';
import { LeadManagementPort, LeadSnapshot } from '../port';

import { LeadAssignmentService } from './lead-assignment.service';
import { LeadHistoryService } from './lead-history.service';
import { LeadService } from './lead.service';

/** The core side of the marketing add-on's work on leads. */
@Injectable()
export class LeadManagementService implements LeadManagementPort {
  constructor(
    @Inject(LEAD_REPOSITORY_TOKEN) private readonly leads: LeadRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly assignment: LeadAssignmentService,
    private readonly history: LeadHistoryService,
    private readonly leadService: LeadService
  ) {}

  async register(
    input: CreateLeadRequestDto,
    channel: LeadChannel
  ): Promise<string> {
    return (await this.leadService.create(input, channel)).id;
  }

  async findSnapshot(leadId: string): Promise<LeadSnapshot | null> {
    const lead = await this.leads.findByIdTenantWide(leadId);
    return lead ? toSnapshot(lead) : null;
  }

  async assignBySystem(
    leadId: string,
    userId: string | null,
    note: string
  ): Promise<void> {
    const lead = await this.leads.findByIdTenantWide(leadId);
    if (!lead || lead.ownerUserId === userId) return;
    await this.assignment.assignTo(lead, userId, { note, isSystem: true });
  }

  async transferOpen(
    fromUserId: string,
    toUserId: string | null,
    note: string
  ): Promise<number> {
    let total = 0;
    for (;;) {
      const moved = await this.assignment.transfer({
        fromUserId,
        toUserId,
        reason: note,
      });
      total += moved;
      if (moved < LEAD_BATCH_SIZE) return total;
    }
  }

  setAutoScore(leadId: string, score: number): Promise<void> {
    return this.leads.setAutoScore(leadId, score);
  }

  setCampaign(leadId: string, campaignId: string): Promise<void> {
    return this.leads.setCampaign(leadId, campaignId);
  }

  fillDetails(leadId: string, details: LeadDetails): Promise<void> {
    return this.leads.fillDetails(leadId, details);
  }

  countOpenByOwners(userIds: string[]): Promise<Map<string, number>> {
    return this.leads.countOpenByOwners(userIds);
  }

  async reclaimWaiting(assignedBefore: Date): Promise<number> {
    const waiting = await this.leads.findWaitingAssignedBefore(
      assignedBefore,
      LEAD_BATCH_SIZE
    );
    for (const lead of waiting) {
      await this.assignment.assignTo(lead, null, {
        note: LEAD_MESSAGES.RECLAIMED_NOTE,
        isSystem: true,
        kind: LeadHistoryKind.RECLAIMED,
      });
    }
    return waiting.length;
  }

  async reactivateLost(closedBefore: Date): Promise<number> {
    const lost = await this.leads.findClosedBefore(
      [LeadStatus.LOST],
      closedBefore,
      LEAD_BATCH_SIZE
    );
    let count = 0;
    for (const lead of lost) {
      const info = await this.contacts.findMessagingInfo(lead.contactId);
      if (!info || info.isDoNotContact) continue;
      await this.reopen(lead);
      count += 1;
    }
    return count;
  }

  countByCampaigns(campaignIds: string[]): Promise<LeadCampaignCounts[]> {
    return this.leads.countByCampaigns(campaignIds);
  }

  countByReferrers(limit: number): Promise<LeadReferrerCount[]> {
    return this.leads.countByReferrers(limit);
  }

  private async reopen(lead: Lead): Promise<void> {
    const from = lead.status;
    lead.status = LeadStatus.NEW;
    lead.closedAt = null;
    lead.lostReasonId = null;
    lead.lostNote = null;
    lead.ownerUserId = null;
    lead.assignedAt = null;
    lead.firstResponseAt = null;
    await this.leads.save(lead);
    await this.history.record({
      leadId: lead.id,
      kind: LeadHistoryKind.REACTIVATED,
      from,
      to: LeadStatus.NEW,
      note: LEAD_MESSAGES.REACTIVATED_NOTE,
      isSystem: true,
    });
  }
}

const toSnapshot = (lead: Lead): LeadSnapshot => ({
  id: lead.id,
  contactId: lead.contactId,
  status: lead.status,
  quality: lead.quality,
  channel: lead.channel,
  source: lead.source,
  campaignId: lead.campaignId,
  utmCampaign: lead.utm?.campaign ?? null,
  referrerContactId: lead.referrerContactId,
  city: lead.city,
  topic: lead.topic,
  readiness: lead.readiness,
  timeframe: lead.timeframe,
  budget: lead.budget,
  ownerUserId: lead.ownerUserId,
  hasNeed: Boolean(lead.need),
  interestCount: lead.interestProductIds.length,
});
