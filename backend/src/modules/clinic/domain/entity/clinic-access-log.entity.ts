import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** Who opened a patient's clinical data and when (23.02). */
@Entity('clinic_access_log')
@Index('idx_clinic_access_contact', ['tenantId', 'contactId', 'createdAt'])
export class ClinicAccessLog extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  /** What was opened: record, patient or consent. */
  @Column({ type: 'varchar', length: 12 })
  target!: string;

  @Column({ name: 'target_id', type: 'uuid', nullable: true })
  targetId!: string | null;
}
