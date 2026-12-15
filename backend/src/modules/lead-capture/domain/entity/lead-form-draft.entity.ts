import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { LeadFormDraftData } from '../interface/lead-form.types';

/**
 * A multi-step form a visitor started: the lead exists from the first step,
 * so a half-filled form is never lost (25.04).
 */
@Entity('lead_form_draft')
@Index('uq_lead_form_draft_token', ['token'], { unique: true })
export class LeadFormDraft extends TenantOwnedEntity {
  @Column({ name: 'form_id', type: 'uuid' })
  formId!: string;

  /** The visitor's secret for the next steps. */
  @Column({ type: 'varchar', length: 64 })
  token!: string;

  @Column({ name: 'lead_id', type: 'uuid' })
  leadId!: string;

  @Column({ type: 'jsonb' })
  data!: LeadFormDraftData;

  @Column({ name: 'appointment_id', type: 'uuid', nullable: true })
  appointmentId!: string | null;

  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true })
  completedAt!: Date | null;
}
