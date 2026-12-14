import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { LeadFormBooking, LeadFormFields } from '../interface/lead-form.types';

/** A web form that sends leads straight into the CRM (02.03). */
@Entity('lead_form')
@Index('uq_lead_form_token', ['token'], { unique: true })
@Index('idx_lead_form_tenant', ['tenantId', 'createdAt'])
export class LeadForm extends TenantOwnedEntity {
  /** Internal name, e.g. "site footer form". */
  @Column({ type: 'varchar', length: 120 })
  name!: string;

  /** The secret part of the public link. */
  @Column({ type: 'varchar', length: 64 })
  token!: string;

  /** Heading shown to visitors. */
  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'jsonb' })
  fields!: LeadFormFields;

  /** Campaign its leads join (02.08). */
  @Column({ name: 'campaign_id', type: 'uuid', nullable: true })
  campaignId!: string | null;

  @Column({ type: 'varchar', length: 60 })
  source!: string;

  @Column({ name: 'success_message', type: 'text', nullable: true })
  successMessage!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  /** Name and phone first, saved at once; the rest on the next step (25.04). */
  @Column({ name: 'is_multi_step', type: 'boolean', default: false })
  isMultiStep!: boolean;

  /** When set, the last step books a sales meeting (25.05). */
  @Column({ type: 'jsonb', nullable: true })
  booking!: LeadFormBooking | null;
}
