import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { FormSubmissionStatus } from '../enum';

/**
 * One post to a form, kept for the per-address limit and the accepted/spam
 * count (02.12). Posts over the limit are refused without a row.
 */
@Entity('lead_form_submission')
@Index('idx_lead_form_submission_ip', ['formId', 'ipHash', 'createdAt'])
export class LeadFormSubmission extends TenantOwnedEntity {
  @Column({ name: 'form_id', type: 'uuid' })
  formId!: string;

  @Column({ name: 'lead_id', type: 'uuid', nullable: true })
  leadId!: string | null;

  @Column({ type: 'varchar', length: 10 })
  status!: FormSubmissionStatus;

  /** SHA-256 of form id and address: limits without keeping the address. */
  @Column({ name: 'ip_hash', type: 'varchar', length: 64 })
  ipHash!: string;
}
