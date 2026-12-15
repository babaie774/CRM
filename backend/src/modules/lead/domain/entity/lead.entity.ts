import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import {
  LeadChannel,
  LeadQuality,
  LeadReadiness,
  LeadStatus,
  LeadTimeframe,
} from '../enum';
import { LeadUtm } from '../interface/lead.types';

/**
 * One inquiry of a contact (02). A returning person gets a new lead on the
 * same contact, so each request keeps its own history (02.10).
 */
@Entity('lead')
@Index('idx_lead_tenant_status', ['tenantId', 'status'])
@Index('idx_lead_tenant_owner', ['tenantId', 'ownerUserId'])
@Index('idx_lead_tenant_contact', ['tenantId', 'contactId'])
@Index('idx_lead_tenant_campaign', ['tenantId', 'campaignId'])
export class Lead extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'varchar', length: 16, default: LeadStatus.NEW })
  status!: LeadStatus;

  @Column({ type: 'varchar', length: 12, default: LeadQuality.UNCHECKED })
  quality!: LeadQuality;

  @Column({ type: 'varchar', length: 8, default: LeadChannel.MANUAL })
  channel!: LeadChannel;

  /** instagram, website, referral, ... (02.07). */
  @Column({ type: 'varchar', length: 60, nullable: true })
  source!: string | null;

  /** Marketing add-on campaign (02.08); a plain id, core does not know campaigns. */
  @Column({ name: 'campaign_id', type: 'uuid', nullable: true })
  campaignId!: string | null;

  /** UTM and referrer of the landing visit (02.09). */
  @Column({ type: 'jsonb', nullable: true })
  utm!: LeadUtm | null;

  /** Who introduced them (08.14). */
  @Column({ name: 'referrer_contact_id', type: 'uuid', nullable: true })
  referrerContactId!: string | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  city!: string | null;

  /** Subject used to match an expert's skills, e.g. "math" (03.04). */
  @Column({ type: 'varchar', length: 60, nullable: true })
  topic!: string | null;

  /** What the person is looking for (04.02). */
  @Column({ type: 'text', nullable: true })
  need!: string | null;

  /** Products of interest (04.03). */
  @Column({
    name: 'interest_product_ids',
    type: 'uuid',
    array: true,
    default: () => "'{}'",
  })
  interestProductIds!: string[];

  /** price, trust, parents, time, ... (04.10). */
  @Column({ type: 'text', array: true, default: () => "'{}'" })
  objections!: string[];

  /** Rials (04.04). */
  @Column({ type: 'bigint', nullable: true, transformer: moneyTransformer })
  budget!: number | null;

  @Column({ type: 'varchar', length: 12, nullable: true })
  timeframe!: LeadTimeframe | null;

  @Column({ type: 'varchar', length: 12, nullable: true })
  readiness!: LeadReadiness | null;

  /** Given by a person (04.07); wins over the rules score when set. */
  @Column({ name: 'manual_score', type: 'smallint', nullable: true })
  manualScore!: number | null;

  /** From the scoring rules of the marketing add-on (04.08). */
  @Column({ name: 'auto_score', type: 'smallint', default: 0 })
  autoScore!: number;

  @Column({ name: 'owner_user_id', type: 'uuid', nullable: true })
  ownerUserId!: string | null;

  @Column({ name: 'assigned_at', type: 'timestamptz', nullable: true })
  assignedAt!: Date | null;

  /** First call or meeting logged on the lead; stops the reclaim clock. */
  @Column({ name: 'first_response_at', type: 'timestamptz', nullable: true })
  firstResponseAt!: Date | null;

  @Column({ name: 'lost_reason_id', type: 'uuid', nullable: true })
  lostReasonId!: string | null;

  @Column({ name: 'lost_note', type: 'varchar', length: 300, nullable: true })
  lostNote!: string | null;

  @Column({ name: 'closed_at', type: 'timestamptz', nullable: true })
  closedAt!: Date | null;

  /** The contact had asked before (02.10). */
  @Column({ name: 'is_returning', type: 'boolean', default: false })
  isReturning!: boolean;
}
