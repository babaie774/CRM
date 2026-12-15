import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import {
  CampaignMessage,
  ContactSegment,
  FollowUpSequence,
  MarketingWorkflow,
  SequenceEnrollment,
} from '../entity';
import {
  CampaignMessageStatus,
  EnrollmentStatus,
  EnrollmentStopReason,
  MessageVariant,
  RuleEntityType,
  RuleEvent,
} from '../enum';

import {
  RecordSnapshot,
  SegmentCondition,
  SegmentContact,
} from './marketing-automation.types';

interface CrudRepository<T> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  count(): Promise<number>;
  create(values: Partial<T>): Promise<T>;
  save(row: T): Promise<T>;
  softDelete(id: string): Promise<void>;
}

export interface WorkflowRepositoryPort extends CrudRepository<MarketingWorkflow> {
  findActiveFor(
    tenantId: string,
    entityType: RuleEntityType,
    event: RuleEvent
  ): Promise<MarketingWorkflow[]>;
  recordRun(id: string): Promise<void>;
}

export type SequenceRepositoryPort = CrudRepository<FollowUpSequence>;
export type SegmentRepositoryPort = CrudRepository<ContactSegment>;

export interface EnrollmentCounts {
  sequenceId: string;
  status: EnrollmentStatus;
  count: number;
}

export interface DueEnrollment {
  id: string;
  tenantId: string;
}

export interface EnrollmentRepositoryPort {
  findPage(
    sequenceId: string,
    page: PageRequest
  ): Promise<Page<SequenceEnrollment>>;
  findById(id: string): Promise<SequenceEnrollment | null>;
  /** Contacts of the list already active in the sequence. */
  findActiveContactIds(
    sequenceId: string,
    contactIds: string[]
  ): Promise<string[]>;
  createMany(rows: Partial<SequenceEnrollment>[]): Promise<number>;
  save(row: SequenceEnrollment): Promise<SequenceEnrollment>;
  stopActive(
    filter: { contactId?: string; sequenceIds?: string[]; sequenceId?: string },
    reason: EnrollmentStopReason
  ): Promise<number>;
  countBySequence(): Promise<EnrollmentCounts[]>;
  /** Worker: active rows whose next step is due, any tenant. */
  findDue(limit: number): Promise<DueEnrollment[]>;
}

export interface MessageStats {
  messageId: string;
  variant: MessageVariant;
  recipients: number;
  sent: number;
  replied: number;
  converted: number;
}

export interface DueMessage {
  id: string;
  tenantId: string;
}

export interface CampaignMessageRepositoryPort {
  findPage(page: PageRequest): Promise<Page<CampaignMessage>>;
  findById(id: string): Promise<CampaignMessage | null>;
  create(values: Partial<CampaignMessage>): Promise<CampaignMessage>;
  save(row: CampaignMessage): Promise<CampaignMessage>;
  stats(messageIds: string[], resultDays: number): Promise<MessageStats[]>;
  addRecipients(
    messageId: string,
    rows: { contactId: string; variant: MessageVariant }[]
  ): Promise<void>;
  markSent(messageId: string, contactId: string): Promise<void>;
  /** Worker: moves due scheduled messages to sending and returns them. */
  claimDue(limit: number): Promise<DueMessage[]>;
  setStatus(id: string, status: CampaignMessageStatus): Promise<void>;
}

/** Read-only SQL over contact, lead, deal and invoice rows of the tenant. */
export interface MarketingQueryRepositoryPort {
  findSnapshot(
    entityType: RuleEntityType,
    entityId: string
  ): Promise<RecordSnapshot | null>;
  countSegment(conditions: SegmentCondition[]): Promise<number>;
  previewSegment(
    conditions: SegmentCondition[],
    limit: number
  ): Promise<SegmentContact[]>;
  /** Contacts that may get marketing SMS: consent, not blocked, a phone. */
  findReachable(
    conditions: SegmentCondition[],
    limit: number
  ): Promise<string[]>;
  campaignExists(campaignId: string): Promise<boolean>;
}

export const WORKFLOW_REPOSITORY_TOKEN = Symbol('WORKFLOW_REPOSITORY_TOKEN');
export const SEQUENCE_REPOSITORY_TOKEN = Symbol('SEQUENCE_REPOSITORY_TOKEN');
export const ENROLLMENT_REPOSITORY_TOKEN = Symbol(
  'ENROLLMENT_REPOSITORY_TOKEN'
);
export const SEGMENT_REPOSITORY_TOKEN = Symbol('SEGMENT_REPOSITORY_TOKEN');
export const CAMPAIGN_MESSAGE_REPOSITORY_TOKEN = Symbol(
  'CAMPAIGN_MESSAGE_REPOSITORY_TOKEN'
);
export const MARKETING_QUERY_REPOSITORY_TOKEN = Symbol(
  'MARKETING_QUERY_REPOSITORY_TOKEN'
);
