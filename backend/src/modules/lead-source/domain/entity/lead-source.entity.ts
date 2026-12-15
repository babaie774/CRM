import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  LEAD_SOURCE_ERROR_MAX_LENGTH,
  LEAD_SOURCE_EXTERNAL_ID_MAX_LENGTH,
  LEAD_SOURCE_NAME_MAX_LENGTH,
} from '../constant';
import { LeadSourceEventStatus, LeadSourceKind } from '../enum';

/** Write-only secrets; never returned, only reported as set or not. */
export interface LeadSourceCredentials {
  /** Divar, Sheypoor, other: sent back in the x-webhook-secret header. */
  sharedSecret?: string;
  /** Meta app secret, for the X-Hub-Signature-256 check. */
  appSecret?: string;
  /** What Meta echoes when the webhook is first registered. */
  verifyToken?: string;
  /** Page access token with leads_retrieval, to read each lead. */
  pageAccessToken?: string;
}

/** One outside place leads come from, with its own webhook address (02.13). */
@Entity({ name: 'lead_source' })
@Index('uq_lead_source_token', ['token'], { unique: true })
export class LeadSource extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: LEAD_SOURCE_NAME_MAX_LENGTH })
  name!: string;

  @Column({ type: 'varchar', length: 20 })
  kind!: LeadSourceKind;

  @Column({ type: 'varchar', length: 64 })
  token!: string;

  @Column({ type: 'jsonb', default: () => "'{}'", select: false })
  credentials!: LeadSourceCredentials;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  /** Marketing campaign every lead from here is tied to. */
  @Column({ name: 'campaign_id', type: 'uuid', nullable: true })
  campaignId!: string | null;

  @Column({ name: 'lead_count', type: 'integer', default: 0 })
  leadCount!: number;

  @Column({ name: 'last_received_at', type: 'timestamptz', nullable: true })
  lastReceivedAt!: Date | null;

  @Column({
    name: 'last_error',
    type: 'varchar',
    length: LEAD_SOURCE_ERROR_MAX_LENGTH,
    nullable: true,
  })
  lastError!: string | null;
}

/** Each lead that came in, so a repeat of the same outside id is skipped. */
@Entity({ name: 'lead_source_event' })
@Index('uq_lead_source_event_external', ['sourceId', 'externalId'], {
  unique: true,
})
export class LeadSourceEvent extends TenantOwnedEntity {
  @Column({ name: 'source_id', type: 'uuid' })
  sourceId!: string;

  @Column({
    name: 'external_id',
    type: 'varchar',
    length: LEAD_SOURCE_EXTERNAL_ID_MAX_LENGTH,
  })
  externalId!: string;

  @Column({ type: 'varchar', length: 20 })
  status!: LeadSourceEventStatus;

  @Column({ name: 'lead_id', type: 'uuid', nullable: true })
  leadId!: string | null;

  @Column({
    name: 'contact_name',
    type: 'varchar',
    length: LEAD_SOURCE_NAME_MAX_LENGTH,
    nullable: true,
  })
  contactName!: string | null;

  @Column({
    type: 'varchar',
    length: LEAD_SOURCE_ERROR_MAX_LENGTH,
    nullable: true,
  })
  error!: string | null;
}
