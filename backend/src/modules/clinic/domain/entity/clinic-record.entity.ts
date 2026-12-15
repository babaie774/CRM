import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { FormData } from '../interface/clinic.types';

/**
 * The doctor's clinical note of one visit (23.02, 28.06). Only clinical
 * staff read it; a confidential note only its doctor (28.08).
 */
@Entity('clinic_record')
@Index('uq_clinic_record_visit', ['tenantId', 'visitId'], { unique: true })
@Index('idx_clinic_record_contact', ['tenantId', 'contactId'])
export class ClinicRecord extends TenantOwnedEntity {
  @Column({ name: 'visit_id', type: 'uuid' })
  visitId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'doctor_user_id', type: 'uuid' })
  doctorUserId!: string;

  @Column({ type: 'text', nullable: true })
  findings!: string | null;

  @Column({ type: 'text', nullable: true })
  actions!: string | null;

  /** The next step the doctor advises (28.06). */
  @Column({ name: 'follow_up', type: 'text', nullable: true })
  followUp!: string | null;

  @Column({ name: 'form_data', type: 'jsonb', default: () => "'{}'" })
  formData!: FormData;

  @Column({ name: 'is_confidential', type: 'boolean', default: false })
  isConfidential!: boolean;
}
