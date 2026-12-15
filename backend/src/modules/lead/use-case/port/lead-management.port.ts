import { LeadChannel } from '../../domain/enum';
import {
  LeadCampaignCounts,
  LeadDetails,
  LeadReferrerCount,
} from '../../domain/interface';
import { CreateLeadRequestDto } from '../dto';

/** What the marketing add-on reads to route and score a lead. */
export interface LeadSnapshot {
  id: string;
  contactId: string;
  status: string;
  quality: string;
  channel: string;
  source: string | null;
  campaignId: string | null;
  utmCampaign: string | null;
  referrerContactId: string | null;
  city: string | null;
  topic: string | null;
  readiness: string | null;
  timeframe: string | null;
  budget: number | null;
  ownerUserId: string | null;
  hasNeed: boolean;
  interestCount: number;
}

/**
 * The marketing add-on works on core leads only through this port: routing
 * (03), scoring (04.08), campaign figures (08) and the reclaim and
 * reactivation jobs (03.07, 04.12).
 */
export interface LeadManagementPort {
  /** A lead from a web form or another channel; same rules as staff entry (02.01). */
  register(input: CreateLeadRequestDto, channel: LeadChannel): Promise<string>;
  findSnapshot(leadId: string): Promise<LeadSnapshot | null>;
  /** Hands the lead to a user (or back to the queue) as the system, with a note (03.09). */
  assignBySystem(
    leadId: string,
    userId: string | null,
    note: string
  ): Promise<void>;
  /** Every open lead of a user to a successor or the queue, with history (27.11). */
  transferOpen(
    fromUserId: string,
    toUserId: string | null,
    note: string
  ): Promise<number>;
  setAutoScore(leadId: string, score: number): Promise<void>;
  /** Links a lead to the campaign its utm_campaign names (02.09). */
  setCampaign(leadId: string, campaignId: string): Promise<void>;
  /** Need and city a visitor gives on a later step of a form (25.04). */
  fillDetails(leadId: string, details: LeadDetails): Promise<void>;
  countOpenByOwners(userIds: string[]): Promise<Map<string, number>>;
  /** Assigned but untouched since before the date: back to the queue. Returns how many. */
  reclaimWaiting(assignedBefore: Date): Promise<number>;
  /** Lost before the date, contact still reachable: open again. Returns how many. */
  reactivateLost(closedBefore: Date): Promise<number>;
  countByCampaigns(campaignIds: string[]): Promise<LeadCampaignCounts[]>;
  countByReferrers(limit: number): Promise<LeadReferrerCount[]>;
}

export const LEAD_MANAGEMENT_PORT = Symbol('LEAD_MANAGEMENT_PORT');
