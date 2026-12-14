import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Lead, LeadHistory, LeadLostReason } from '../entity';
import { LeadStatus } from '../enum';

import {
  LeadCampaignCounts,
  LeadListFilter,
  LeadReferrerCount,
} from './lead.types';

/** Answers a visitor adds after the first step of a form (25.04). */
export interface LeadDetails {
  need?: string;
  city?: string;
}

export interface LeadRepositoryPort {
  findPage(filter: LeadListFilter, page: PageRequest): Promise<Page<Lead>>;
  findById(id: string): Promise<Lead | null>;
  /** Not narrowed to the actor's own leads: for system work and checks. */
  findByIdTenantWide(id: string): Promise<Lead | null>;
  hasEarlierLead(contactId: string): Promise<boolean>;
  create(values: Partial<Lead>): Promise<Lead>;
  save(lead: Lead): Promise<Lead>;
  setAutoScore(id: string, score: number): Promise<void>;
  setCampaign(id: string, campaignId: string): Promise<void>;
  fillDetails(id: string, details: LeadDetails): Promise<void>;
  countOpenByOwners(userIds: string[]): Promise<Map<string, number>>;
  findOpenIdsByOwner(userId: string, limit: number): Promise<string[]>;
  findWaitingAssignedBefore(before: Date, limit: number): Promise<Lead[]>;
  findClosedBefore(
    statuses: LeadStatus[],
    before: Date,
    limit: number
  ): Promise<Lead[]>;
  countByCampaigns(campaignIds: string[]): Promise<LeadCampaignCounts[]>;
  countByReferrers(limit: number): Promise<LeadReferrerCount[]>;
  moveContact(fromId: string, toId: string): Promise<void>;
}

export const LEAD_REPOSITORY_TOKEN = Symbol('LEAD_REPOSITORY_TOKEN');

export interface LeadHistoryRepositoryPort {
  add(values: Partial<LeadHistory>): Promise<void>;
  findByLead(leadId: string, limit: number): Promise<LeadHistory[]>;
}

export const LEAD_HISTORY_REPOSITORY_TOKEN = Symbol(
  'LEAD_HISTORY_REPOSITORY_TOKEN'
);

export interface LeadLostReasonRepositoryPort {
  findAll(): Promise<LeadLostReason[]>;
  findById(id: string): Promise<LeadLostReason | null>;
  count(): Promise<number>;
  create(values: Partial<LeadLostReason>): Promise<LeadLostReason>;
  save(reason: LeadLostReason): Promise<LeadLostReason>;
  softDelete(id: string): Promise<void>;
}

export const LEAD_LOST_REASON_REPOSITORY_TOKEN = Symbol(
  'LEAD_LOST_REASON_REPOSITORY_TOKEN'
);
